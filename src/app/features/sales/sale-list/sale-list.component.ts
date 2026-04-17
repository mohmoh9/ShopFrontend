import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Sale } from '../../../core/models/models';

@Component({
  selector: 'app-sale-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="topbar">
      <span class="topbar-title">Ventes</span>
      <div class="topbar-actions">
        <a routerLink="/sales/new" class="btn btn-primary">
          <span class="material-icons">add</span> Nouvelle vente
        </a>
      </div>
    </div>

    <div class="page-body">
      <div class="card">
        <div class="search-bar" style="justify-content:flex-end">
          <button class="btn btn-outline" (click)="loadSales()">
            <span class="material-icons">refresh</span>
          </button>
        </div>

        @if (loading) {
          <div class="spinner-wrap"><div class="spinner"></div></div>
        } @else if (sales.length === 0) {
          <div class="empty-state">
            <span class="material-icons">receipt_long</span>
            <p>Aucune vente enregistrée</p>
            <a routerLink="/sales/new" class="btn btn-primary mt-16">
              <span class="material-icons">add</span> Créer une vente
            </a>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Client</th>
                  <th>Articles</th>
                  <th>Total</th>
                  <th>Paiement</th>
                  <th>Caissier</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (s of sales; track s.id) {
                  <tr>
                    <td class="text-muted text-sm">#{{ s.id | number:'5.0-0' }}</td>
                    <td class="fw-600">{{ s.client?.fullName || 'Comptoir' }}</td>
                    <td>
                      <span class="badge badge-gray">{{ s.items.length }} article{{ s.items.length > 1 ? 's' : '' }}</span>
                    </td>
                    <td class="fw-600">{{ s.totalAmount | number:'1.0-0' }} FCFA</td>
                    <td>
                      <span class="badge" [ngClass]="paymentClass(s.paymentMethod)">
                        {{ paymentLabel(s.paymentMethod) }}
                      </span>
                    </td>
                    <td>{{ s.createdBy?.fullName }}</td>
                    <td class="text-muted text-sm">{{ s.saleDate | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td>
                      <div class="flex gap-8">
                        <button class="btn btn-sm btn-outline" title="Voir le détail"
                                (click)="openDetail(s)">
                          <span class="material-icons" style="font-size:15px">visibility</span>
                        </button>
                        <button class="btn btn-sm btn-primary" title="Télécharger le reçu"
                                (click)="downloadReceipt(s)" [disabled]="downloading === s.id">
                          <span class="material-icons" style="font-size:15px">download</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    <!-- Modal détail vente -->
    @if (selectedSale) {
      <div class="modal-overlay" (click)="closeDetail()">
        <div class="modal" style="max-width:600px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Vente #{{ selectedSale.id }}</h3>
            <button class="btn btn-ghost btn-icon" (click)="closeDetail()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            <!-- Info vente -->
            <div class="detail-grid">
              <div><span class="text-muted text-sm">Client</span>
                <div class="fw-600">{{ selectedSale.client?.fullName || 'Vente comptoir' }}</div>
              </div>
              <div><span class="text-muted text-sm">Date</span>
                <div class="fw-600">{{ selectedSale.saleDate | date:'dd/MM/yyyy HH:mm' }}</div>
              </div>
              <div><span class="text-muted text-sm">Caissier</span>
                <div class="fw-600">{{ selectedSale.createdBy?.fullName }}</div>
              </div>
              <div><span class="text-muted text-sm">Paiement</span>
                <div><span class="badge" [ngClass]="paymentClass(selectedSale.paymentMethod)">
                  {{ paymentLabel(selectedSale.paymentMethod) }}</span>
                </div>
              </div>
            </div>
            <!-- Articles -->
            <div style="margin-top:16px">
              <table>
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Qté</th>
                    <th>P.U.</th>
                    <th>Sous-total</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of selectedSale.items; track item.id) {
                    <tr>
                      <td>{{ item.product?.name }}</td>
                      <td>{{ item.quantity }}</td>
                      <td>{{ item.unitPrice | number:'1.0-0' }} FCFA</td>
                      <td class="fw-600">{{ item.subtotal | number:'1.0-0' }} FCFA</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <div class="total-bar">
              <span>TOTAL</span>
              <span class="fw-600" style="font-size:18px">{{ selectedSale.totalAmount | number:'1.0-0' }} FCFA</span>
            </div>
            @if (selectedSale.notes) {
              <div class="alert alert-warning" style="margin-top:12px">Note : {{ selectedSale.notes }}</div>
            }
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeDetail()">Fermer</button>
            <button class="btn btn-primary" (click)="downloadReceipt(selectedSale!)"
                    [disabled]="downloading === selectedSale.id">
              <span class="material-icons">download</span>
              {{ downloading === selectedSale.id ? 'Génération…' : 'Télécharger le reçu' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .detail-grid > div { background: var(--bg); border-radius: var(--radius); padding: 10px 14px; }
    .total-bar {
      display: flex; justify-content: space-between; align-items: center;
      background: var(--primary-light); border-radius: var(--radius);
      padding: 12px 16px; margin-top: 12px; color: var(--primary-dark);
    }
  `]
})
export class SaleListComponent implements OnInit {
  sales: Sale[]  = [];
  loading        = true;
  downloading: number | null = null;
  selectedSale: Sale | null  = null;

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit(): void { this.loadSales(); }

  loadSales(): void {
    this.loading = true;
    this.api.getSales().subscribe({
      next: list => { this.sales = list; this.loading = false; },
      error: ()  => this.loading = false
    });
  }

  openDetail(s: Sale): void  { this.selectedSale = s; }
  closeDetail(): void        { this.selectedSale = null; }

  downloadReceipt(s: Sale): void {
    this.downloading = s.id;
    this.api.downloadReceipt(s.id).subscribe({
      next: blob => {
        const url  = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href  = url;
        link.download = `recu-vente-${s.id}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        this.toast.success('Reçu téléchargé');
        this.downloading = null;
      },
      error: () => {
        this.toast.error('Erreur lors du téléchargement');
        this.downloading = null;
      }
    });
  }

  paymentLabel(m: string): string {
    return m === 'CASH' ? 'Espèces' : m === 'CARD' ? 'Carte' : 'Mobile Money';
  }
  paymentClass(m: string): string {
    return m === 'CASH' ? 'badge-success' : m === 'CARD' ? 'badge-primary' : 'badge-warning';
  }
}
