import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent, FooterComponent, ToastComponent],
  template: `
    <app-toast></app-toast>
    <ng-container *ngIf="showShell; else bareLayout">
      <div class="min-h-screen flex flex-col">
        <app-navbar></app-navbar>
        <div class="flex flex-1">
          <app-sidebar></app-sidebar>
          <main class="flex-1 min-w-0">
            <router-outlet></router-outlet>
          </main>
        </div>
        <app-footer></app-footer>
      </div>
    </ng-container>
    <ng-template #bareLayout>
      <router-outlet></router-outlet>
    </ng-template>
  `
})
export class AppComponent {
  private router = inject(Router);
  showShell = false;

  constructor() {
    this.updateShell(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.updateShell(e.urlAfterRedirects));
  }

  private updateShell(url: string): void {
    const path = url.split('?')[0];
    this.showShell = path !== '/' && !path.startsWith('/auth/');
  }
}
