import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="layout">

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <span class="brand-icon">🛍️</span>
          <span class="brand-name">Ma Boutique</span>
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="material-icons">dashboard</span> Tableau de bord
          </a>
          <a routerLink="/products" routerLinkActive="active" class="nav-item">
            <span class="material-icons">inventory_2</span> Produits
          </a>
          <a routerLink="/clients" routerLinkActive="active" class="nav-item">
            <span class="material-icons">people</span> Clients
          </a>
          <a routerLink="/sales" routerLinkActive="active" class="nav-item">
            <span class="material-icons">receipt_long</span> Ventes
          </a>
          @if (auth.isAdmin()) {
            <div class="nav-section">Administration</div>
            <a routerLink="/users" routerLinkActive="active" class="nav-item">
              <span class="material-icons">manage_accounts</span> Utilisateurs
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">{{ initials() }}</div>
            <div>
              <div class="fw-600" style="font-size:13px">{{ auth.currentUser()?.fullName }}</div>
              <div class="text-sm text-muted">{{ auth.currentUser()?.role }}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-icon" (click)="auth.logout()" title="Déconnexion">
            <span class="material-icons" style="font-size:18px">logout</span>
          </button>
        </div>
      </aside>

      <!-- Content -->
      <div class="main-content">
        <router-outlet />
      </div>

    </div>
  `,
  styles: [`
    .sidebar {
      position: fixed; top: 0; left: 0; bottom: 0;
      width: var(--sidebar-w);
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      z-index: 100;
    }
    .sidebar-brand {
      padding: 18px 16px;
      display: flex; align-items: center; gap: 10px;
      border-bottom: 1px solid var(--border);
      font-size: 15px; font-weight: 700;
    }
    .brand-icon { font-size: 22px; }
    .sidebar-nav { flex: 1; padding: 12px 8px; overflow-y: auto; }
    .nav-section {
      font-size: 10px; font-weight: 600; text-transform: uppercase;
      letter-spacing: .08em; color: var(--text-muted);
      padding: 14px 10px 6px;
    }
    .nav-item {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 10px; border-radius: var(--radius);
      font-size: 13px; font-weight: 500; color: var(--text-muted);
      text-decoration: none; margin-bottom: 2px;
      transition: all .15s;
    }
    .nav-item .material-icons { font-size: 18px; }
    .nav-item:hover  { background: var(--bg); color: var(--text); }
    .nav-item.active { background: var(--primary-light); color: var(--primary); }
    .sidebar-footer {
      padding: 14px;
      border-top: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .user-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .user-info > div { min-width: 0; }
    .user-info .fw-600, .user-info .text-sm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  `]
})
export class LayoutComponent {
  constructor(public auth: AuthService) {}

  initials(): string {
    const name = this.auth.currentUser()?.fullName ?? '';
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }
}
