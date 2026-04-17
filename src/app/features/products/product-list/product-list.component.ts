import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Product, ProductRequest, StockAdjustmentRequest } from '../../../core/models/models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <span class="topbar-title">Produits</span>
      <div class="topbar-actions">
        <button class="btn btn-primary" (click)="openForm()">
          <span class="material-icons">add</span> Nouveau produit
        </button>
      </div>
    </div>

    <div class="page-body">
      <div class="card">
        <!-- Search -->
        <div class="search-bar">
          <div class="search-input-wrap">
            <span class="material-icons">search</span>
            <input placeholder="Rechercher un produit…" [(ngModel)]="searchTerm"
                   (input)="onSearch()" />
          </div>
          <select class="form-control" style="width:180px" [(ngModel)]="filterCategory"
                  (change)="onSearch()">
            <option value="">Toutes catégories</option>
            @for (cat of categories; track cat) {
              <option [value]="cat">{{ cat }}</option>
            }
          </select>
          <button class="btn btn-outline" (click)="loadProducts()">
            <span class="material-icons">refresh</span>
          </button>
        </div>

        @if (loading) {
          <div class="spinner-wrap"><div class="spinner"></div></div>
        } @else if (products.length === 0) {
          <div class="empty-state">
            <span class="material-icons">inventory_2</span>
            <p>Aucun produit trouvé</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Prix</th>
                  <th>Stock</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of products; track p.id) {
                  <tr>
                    <td>
                      <div class="fw-600">{{ p.name }}</div>
                      @if (p.description) {
                        <div class="text-sm text-muted">{{ p.description | slice:0:50 }}{{ p.description.length > 50 ? '…' : '' }}</div>
                      }
                    </td>
                    <td><span class="badge badge-gray">{{ p.category || '—' }}</span></td>
                    <td class="fw-600">{{ p.price | number:'1.0-0' }} FCFA</td>
                    <td>
                      <div class="stock-cell">
                        <span [class]="p.stockQuantity === 0 ? 'fw-600' : ''">{{ p.stockQuantity }}</span>
                        <button class="btn btn-sm btn-ghost btn-icon" title="Approvisionner"
                                (click)="openStock(p)">
                          <span class="material-icons" style="font-size:16px">add_circle_outline</span>
                        </button>
                      </div>
                    </td>
                    <td>
                      @if (p.stockQuantity === 0) {
                        <span class="badge badge-danger">Rupture</span>
                      } @else if (p.stockQuantity <= p.alertThreshold) {
                        <span class="badge badge-warning">Stock bas</span>
                      } @else {
                        <span class="badge badge-success">En stock</span>
                      }
                    </td>
                    <td>
                      <div class="flex gap-8">
                        <button class="btn btn-sm btn-ghost btn-icon" title="Modifier"
                                (click)="openForm(p)">
                          <span class="material-icons" style="font-size:16px">edit</span>
                        </button>
                        @if (auth.isAdmin()) {
                          <button class="btn btn-sm btn-ghost btn-icon" title="Supprimer"
                                  (click)="deleteProduct(p)" style="color:var(--danger)">
                            <span class="material-icons" style="font-size:16px">delete</span>
                          </button>
                        }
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

    <!-- Modal Produit -->
    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingProduct ? 'Modifier le produit' : 'Nouveau produit' }}</h3>
            <button class="btn btn-ghost btn-icon" (click)="closeForm()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-group" style="grid-column:1/-1">
                <label class="form-label">Nom du produit *</label>
                <input class="form-control" [(ngModel)]="form.name" placeholder="Ex: Sucre 1kg" />
              </div>
              <div class="form-group" style="grid-column:1/-1">
                <label class="form-label">Description</label>
                <textarea class="form-control" [(ngModel)]="form.description" rows="2"
                          placeholder="Description optionnelle"></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Prix (FCFA) *</label>
                <input class="form-control" type="number" [(ngModel)]="form.price" min="0" />
              </div>
              <div class="form-group">
                <label class="form-label">Catégorie</label>
                <input class="form-control" [(ngModel)]="form.category" placeholder="Ex: Alimentation" />
              </div>
              @if (!editingProduct) {
                <div class="form-group">
                  <label class="form-label">Stock initial *</label>
                  <input class="form-control" type="number" [(ngModel)]="form.stockQuantity" min="0" />
                </div>
              }
              <div class="form-group">
                <label class="form-label">Seuil d'alerte</label>
                <input class="form-control" type="number" [(ngModel)]="form.alertThreshold" min="0" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeForm()">Annuler</button>
            <button class="btn btn-primary" (click)="saveProduct()" [disabled]="saving">
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Modal Stock -->
    @if (showStock) {
      <div class="modal-overlay" (click)="closeStock()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Approvisionner — {{ selectedProduct?.name }}</h3>
            <button class="btn btn-ghost btn-icon" (click)="closeStock()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning" style="margin-bottom:14px">
              Stock actuel : <strong>{{ selectedProduct?.stockQuantity }}</strong> unité(s)
            </div>
            <div class="form-group">
              <label class="form-label">Quantité à ajouter *</label>
              <input class="form-control" type="number" [(ngModel)]="stockQty" min="1" />
            </div>
            <div class="form-group">
              <label class="form-label">Motif</label>
              <input class="form-control" [(ngModel)]="stockReason" placeholder="Ex: Livraison fournisseur" />
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeStock()">Annuler</button>
            <button class="btn btn-success" (click)="saveStock()" [disabled]="saving">
              <span class="material-icons">add</span>
              {{ saving ? 'Traitement…' : 'Approvisionner' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .stock-cell { display: flex; align-items: center; gap: 4px; }
    textarea.form-control { resize: vertical; font-family: inherit; }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  categories: string[] = [];
  loading      = true;
  saving       = false;
  searchTerm   = '';
  filterCategory = '';

  showForm      = false;
  editingProduct: Product | null = null;
  form: ProductRequest = this.emptyForm();

  showStock      = false;
  selectedProduct: Product | null = null;
  stockQty    = 1;
  stockReason = '';

  constructor(
    private api: ApiService,
    private toast: ToastService,
    public auth: AuthService
  ) {}

  ngOnInit(): void { this.loadProducts(); }

  loadProducts(): void {
    this.loading = true;
    this.api.getProducts(this.searchTerm || undefined, this.filterCategory || undefined)
      .subscribe({
        next: list => {
          this.products   = list;
          this.categories = [...new Set(list.map(p => p.category).filter(Boolean))];
          this.loading    = false;
        },
        error: () => this.loading = false
      });
  }

  onSearch(): void { this.loadProducts(); }

  openForm(p?: Product): void {
    this.editingProduct = p ?? null;
    this.form = p ? {
      name: p.name, description: p.description, price: p.price,
      stockQuantity: p.stockQuantity, alertThreshold: p.alertThreshold,
      category: p.category, imageUrl: p.imageUrl
    } : this.emptyForm();
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; }

  saveProduct(): void {
    if (!this.form.name || !this.form.price) {
      this.toast.error('Nom et prix sont obligatoires'); return;
    }
    this.saving = true;
    const obs = this.editingProduct
      ? this.api.updateProduct(this.editingProduct.id, this.form)
      : this.api.createProduct(this.form);

    obs.subscribe({
      next: () => {
        this.toast.success(this.editingProduct ? 'Produit modifié' : 'Produit créé');
        this.closeForm(); this.loadProducts(); this.saving = false;
      },
      error: () => { this.toast.error('Erreur lors de l\'enregistrement'); this.saving = false; }
    });
  }

  deleteProduct(p: Product): void {
    if (!confirm(`Supprimer « ${p.name} » ?`)) return;
    this.api.deleteProduct(p.id).subscribe({
      next: () => { this.toast.success('Produit supprimé'); this.loadProducts(); },
      error: () => this.toast.error('Erreur lors de la suppression')
    });
  }

  openStock(p: Product): void {
    this.selectedProduct = p; this.stockQty = 1; this.stockReason = '';
    this.showStock = true;
  }

  closeStock(): void { this.showStock = false; }

  saveStock(): void {
    if (!this.stockQty || this.stockQty < 1) {
      this.toast.error('Quantité invalide'); return;
    }
    this.saving = true;
    const req: StockAdjustmentRequest = {
      quantity: this.stockQty,
      movementType: 'ENTREE',
      reason: this.stockReason || 'Approvisionnement'
    };
    this.api.increaseStock(this.selectedProduct!.id, req).subscribe({
      next: () => {
        this.toast.success('Stock mis à jour');
        this.closeStock(); this.loadProducts(); this.saving = false;
      },
      error: () => { this.toast.error('Erreur lors de l\'approvisionnement'); this.saving = false; }
    });
  }

  private emptyForm(): ProductRequest {
    return { name: '', description: '', price: 0, stockQuantity: 0, alertThreshold: 5, category: '' };
  }
}
