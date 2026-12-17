#!/usr/bin/env bash

# Restart SkyWings services with the OpenTelemetry Java agent on APP_HOST (from .env).

set -euo pipefail

[ -f .env ] && set -a && . ./.env && set +a

APP_HOST=${APP_HOST:-192.168.1.14}
AGENT=./opentelemetry-javaagent.jar
OTLP=${OTLP:-http://${APP_HOST}:4318}      # collector from step 1
MYSQL_HOST=${MYSQL_HOST:-${APP_HOST}}
MYSQL_PORT=${MYSQL_PORT:-3307}

if [ -z "${SPRING_DATASOURCE_PASSWORD:-}" ]; then
  read -s -p "DB password: " SPRING_DATASOURCE_PASSWORD
  echo
fi
export SPRING_DATASOURCE_PASSWORD             # set in env; never on the command line

if command -v mysql >/dev/null 2>&1; then
  if ! MYSQL_PWD="$SPRING_DATASOURCE_PASSWORD" mysql -h "$MYSQL_HOST" -P "$MYSQL_PORT" -u root -e "SELECT 1;" >/dev/null 2>&1; then
    echo "ERROR: MySQL login failed for root@${MYSQL_HOST}:${MYSQL_PORT}. Check SPRING_DATASOURCE_PASSWORD (should be BOOMI)." >&2
    exit 1
  fi
fi

mkdir -p logs

# start order: registry first, gateway last
SERVICES="eureka-server:8761:
auth-service:8081:flight_auth_db
flight-service:8082:flight_db
booking-service:8084:flight_booking_db
fare-service:8085:flight_fare_db
seat-service:8086:flight_seat_db
payment-service:8087:flight_payment_db
invoice-service:8088:flight_invoice_db
notification-service:8089:flight_notification_db
profile-service:8091:flight_profile_db
flight-tracking-service:8095:flight_tracking_db
api-gateway:8080:"

for entry in $SERVICES; do
  IFS=: read -r name port db_name <<< "$entry"

  pid=$(ss -ltnpH "sport = :$port" | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2 || true)
  if [ -n "$pid" ]; then
    echo "stopping $name (pid $pid)"
    kill "$pid"
    for i in $(seq 30); do kill -0 "$pid" 2>/dev/null || break; sleep 1; done
  fi

  jar=$(ls "$name"/target/*.jar | grep -v '\.original$' | head -n 1)

  extra_args=(
    "--server.address=${APP_HOST}"
    "--eureka.instance.hostname=${APP_HOST}"
    "--eureka.instance.ip-address=${APP_HOST}"
    "--eureka.instance.prefer-ip-address=true"
  )

  if [ "$name" = "eureka-server" ]; then
    extra_args+=("--eureka.client.service-url.defaultZone=http://${APP_HOST}:8761/eureka/")
  else
    extra_args+=(
      "--eureka.client.service-url.defaultZone=http://${APP_HOST}:8761/eureka/"
      "--spring.rabbitmq.host=${APP_HOST}"
    )
  fi

  if [ -n "$db_name" ]; then
    extra_args+=("--spring.datasource.url=jdbc:mysql://${MYSQL_HOST}:${MYSQL_PORT}/${db_name}?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true")
  fi

  if [ "$name" = "booking-service" ]; then
    extra_args+=("--notification.service.url=http://${APP_HOST}:8089/api/notifications")
  fi

  if [ "$name" = "flight-tracking-service" ]; then
    export EUREKA_CLIENT_ENABLED=true EUREKA_REGISTER=true EUREKA_FETCH=true
    extra_args+=("--flight.service.url=http://${APP_HOST}:8082/api/flights")
  fi

  echo "starting $name on ${APP_HOST}:${port} ($jar)"
  OTEL_SERVICE_NAME=$name \
  OTEL_EXPORTER_OTLP_ENDPOINT=$OTLP \
  OTEL_RESOURCE_ATTRIBUTES=deployment.environment=test \
  OTEL_JAVA_DISABLED_RESOURCE_PROVIDERS=io.opentelemetry.instrumentation.resources.ProcessResourceProvider \
  nohup java -javaagent:$AGENT -Xmx256m -jar "$jar" "${extra_args[@]}" \
    > "logs/$name.log" 2>&1 &

  sleep 20                                    # let it register in Eureka before the next one
done
