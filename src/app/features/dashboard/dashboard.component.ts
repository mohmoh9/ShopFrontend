import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardStats, Product } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="topbar">
      <span class="topbar-title">Tableau de bord</span>
      <div class="topbar-actions">
        <span class="text-muted text-sm">{{ today | date:'EEEE d MMMM yyyy':'':'fr' }}</span>
      </div>
    </div>

    <div class="page-body">

      @if (loading) {
        <div class="spinner-wrap"><div class="spinner"></div></div>
      } @else {

        <!-- Bienvenue -->
        <div class="welcome-banner">
          <div>
            <h2>Bonjour, {{ auth.currentUser()?.fullName }} 👋</h2>
            <p>Voici un résumé de votre activité aujourd'hui.</p>
          </div>
          <a routerLink="/sales/new" class="btn btn-primary">
            <span class="material-icons">add</span> Nouvelle vente
          </a>
        </div>

        <!-- Stats cards -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon purple">
              <span class="material-icons">receipt_long</span>
            </div>
            <div>
              <div class="stat-value">{{ stats?.salesToday ?? 0 }}</div>
              <div class="stat-label">Ventes aujourd'hui</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon green">
              <span class="material-icons">payments</span>
            </div>
            <div>
              <div class="stat-value">{{ (stats?.revenueToday ?? 0) | number:'1.0-0' }}</div>
              <div class="stat-label">Recettes du jour (FCFA)</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon blue">
              <span class="material-icons">calendar_month</span>
            </div>
            <div>
              <div class="stat-value">{{ (stats?.revenueThisMonth ?? 0) | number:'1.0-0' }}</div>
              <div class="stat-label">Recettes du mois (FCFA)</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon amber">
              <span class="material-icons">inventory_2</span>
            </div>
            <div>
              <div class="stat-value">{{ stats?.totalProducts ?? 0 }}</div>
              <div class="stat-label">Produits actifs</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon green">
              <span class="material-icons">people</span>
            </div>
            <div>
              <div class="stat-value">{{ stats?.totalClients ?? 0 }}</div>
              <div class="stat-label">Clients enregistrés</div>
            </div>
          </div>
          @if (auth.isAdmin()) {
            <div class="stat-card">
              <div class="stat-icon purple">
                <span class="material-icons">manage_accounts</span>
              </div>
              <div>
                <div class="stat-value">{{ stats?.totalUsers ?? 0 }}</div>
                <div class="stat-label">Utilisateurs</div>
              </div>
            </div>
          }
        </div>

        <!-- Alertes stock bas -->
        @if ((stats?.lowStockProducts ?? []).length > 0) {
          <div class="card" style="margin-bottom:24px">
            <div class="card-header">
              <div class="card-title" style="color:var(--warning)">
                <span class="material-icons" style="vertical-align:middle;font-size:18px;margin-right:6px">warning</span>
                Alerte stock bas ({{ stats?.lowStockProducts?.length }})
              </div>
              <a routerLink="/products" class="btn btn-sm btn-outline">Voir tout</a>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Catégorie</th>
                    <th>Stock actuel</th>
                    <th>Seuil d'alerte</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of stats?.lowStockProducts; track p.id) {
                    <tr>
                      <td><span class="fw-600">{{ p.name }}</span></td>
                      <td><span class="badge badge-gray">{{ p.category || '—' }}</span></td>
                      <td>{{ p.stockQuantity }}</td>
                      <td>{{ p.alertThreshold }}</td>
                      <td>
                        @if (p.stockQuantity === 0) {
                          <span class="badge badge-danger">Rupture</span>
                        } @else {
                          <span class="badge badge-warning">Stock bas</span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Actions rapides -->
        <div class="quick-actions">
          <h3 style="font-size:14px;font-weight:600;margin-bottom:14px">Actions rapides</h3>
          <div class="quick-grid">
            <a routerLink="/sales/new" class="quick-card">
              <span class="material-icons qc-icon green">add_shopping_cart</span>
              <span>Nouvelle vente</span>
            </a>
            <a routerLink="/products" class="quick-card">
              <span class="material-icons qc-icon blue">inventory_2</span>
              <span>Gérer les produits</span>
            </a>
            <a routerLink="/clients" class="quick-card">
              <span class="material-icons qc-icon purple">person_add</span>
              <span>Nouveau client</span>
            </a>
            <a routerLink="/sales" class="quick-card">
              <span class="material-icons qc-icon amber">receipt_long</span>
              <span>Historique ventes</span>
            </a>
          </div>
        </div>

      }
    </div>
  `,
  styles: [`
    .welcome-banner {
      display: flex; align-items: center; justify-content: space-between;
      background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
      border-radius: var(--radius-lg); padding: 24px; color: #fff;
      margin-bottom: 24px;
    }
    .welcome-banner h2 { font-size: 18px; font-weight: 600; }
    .welcome-banner p  { font-size: 13px; opacity: .85; margin-top: 4px; }
    .welcome-banner .btn-primary { background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.4); }
    .welcome-banner .btn-primary:hover { background: rgba(255,255,255,.35); }
    .quick-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px,1fr)); gap: 12px; }
    .quick-card {
      display: flex; flex-direction: column; align-items: center; gap: 10px;
      padding: 20px 16px; background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius-lg); text-decoration: none; color: var(--text);
      font-size: 13px; font-weight: 500; transition: all .15s; text-align: center;
    }
    .quick-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
    .qc-icon { font-size: 28px !important; }
    .qc-icon.green  { color: var(--success); }
    .qc-icon.blue   { color: #2563eb; }
    .qc-icon.purple { color: var(--primary); }
    .qc-icon.amber  { color: var(--warning); }
  `]
})
export class DashboardComponent implements OnInit {
  stats?: DashboardStats;
  loading = true;
  today   = new Date();

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit(): void {
    if (this.auth.isAdmin()) {
      this.api.getDashboardStats().subscribe({
        next: s  => { this.stats = s; this.loading = false; },
        error: () => this.loading = false
      });
    } else {
      this.loading = false;
    }
  }
}
