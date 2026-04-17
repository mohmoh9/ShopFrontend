import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product, Client, SaleRequest, PaymentMethod } from '../../../core/models/models';

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-sale-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <span class="topbar-title">Nouvelle vente</span>
      <div class="topbar-actions">
        <button class="btn btn-outline" (click)="router.navigate(['/sales'])">
          <span class="material-icons">arrow_back</span> Retour
        </button>
      </div>
    </div>

    <div class="page-body">
      <div class="sale-layout">

        <!-- Colonne gauche : recherche produits -->
        <div class="sale-left">
          <div class="card" style="margin-bottom:16px">
            <div class="card-title" style="margin-bottom:14px">
              <span class="material-icons" style="vertical-align:middle;margin-right:6px">inventory_2</span>
              Sélectionner des produits
            </div>
            <div class="search-input-wrap" style="margin-bottom:14px">
              <span class="material-icons">search</span>
              <input placeholder="Rechercher un produit…" [(ngModel)]="productSearch"
                     (input)="searchProducts()" />
            </div>
            @if (loadingProducts) {
              <div class="spinner-wrap" style="padding:20px"><div class="spinner"></div></div>
            } @else if (filteredProducts.length === 0) {
              <div class="empty-state" style="padding:20px">
                <p>Aucun produit trouvé</p>
              </div>
            } @else {
              <div class="product-grid">
                @for (p of filteredProducts; track p.id) {
                  <div class="product-card" [class.out-of-stock]="p.stockQuantity === 0"
                       (click)="addToCart(p)">
                    <div class="fw-600" style="font-size:13px">{{ p.name }}</div>
                    <div class="text-sm text-muted">{{ p.category }}</div>
                    <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">
                      <span class="fw-600" style="color:var(--primary)">{{ p.price | number:'1.0-0' }} FCFA</span>
                      <span class="badge" [ngClass]="p.stockQuantity === 0 ? 'badge-danger' : p.stockQuantity <= p.alertThreshold ? 'badge-warning' : 'badge-success'">
                        {{ p.stockQuantity }} en stock
                      </span>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <!-- Colonne droite : panier + paiement -->
        <div class="sale-right">
          <!-- Client -->
          <div class="card" style="margin-bottom:16px">
            <div class="card-title" style="margin-bottom:12px">
              <span class="material-icons" style="vertical-align:middle;margin-right:6px">person</span>
              Client (optionnel)
            </div>
            <select class="form-control" [(ngModel)]="selectedClientId">
              <option [value]="null">— Vente comptoir —</option>
              @for (c of clients; track c.id) {
                <option [value]="c.id">{{ c.fullName }}{{ c.phone ? ' · ' + c.phone : '' }}</option>
              }
            </select>
          </div>

          <!-- Panier -->
          <div class="card" style="margin-bottom:16px">
            <div class="card-title" style="margin-bottom:12px">
              <span class="material-icons" style="vertical-align:middle;margin-right:6px">shopping_cart</span>
              Panier
              @if (cart.length > 0) {
                <span class="badge badge-primary" style="margin-left:8px">{{ cart.length }}</span>
              }
            </div>

            @if (cart.length === 0) {
              <div class="empty-state" style="padding:20px">
                <span class="material-icons">shopping_cart</span>
                <p>Cliquez sur un produit pour l'ajouter</p>
              </div>
            } @else {
              <div class="cart-items">
                @for (item of cart; track item.product.id) {
                  <div class="cart-item">
                    <div class="cart-item-info">
                      <div class="fw-600 text-sm">{{ item.product.name }}</div>
                      <div class="text-sm text-muted">{{ item.product.price | number:'1.0-0' }} FCFA / unité</div>
                    </div>
                    <div class="cart-item-controls">
                      <button class="qty-btn" (click)="decQty(item)">−</button>
                      <span class="qty-val">{{ item.quantity }}</span>
                      <button class="qty-btn"
                              [disabled]="item.quantity >= item.product.stockQuantity"
                              (click)="incQty(item)">+</button>
                      <span class="cart-subtotal">{{ item.product.price * item.quantity | number:'1.0-0' }}</span>
                      <button class="btn btn-ghost btn-icon" (click)="removeFromCart(item)">
                        <span class="material-icons" style="font-size:16px;color:var(--danger)">close</span>
                      </button>
                    </div>
                  </div>
                }
              </div>
              <div class="cart-total">
                <span>Total</span>
                <span class="fw-600" style="font-size:18px;color:var(--primary)">
                  {{ total | number:'1.0-0' }} FCFA
                </span>
              </div>
            }
          </div>

          <!-- Paiement -->
          <div class="card">
            <div class="card-title" style="margin-bottom:12px">
              <span class="material-icons" style="vertical-align:middle;margin-right:6px">payments</span>
              Paiement
            </div>
            <div class="form-group">
              <label class="form-label">Mode de paiement *</label>
              <div class="payment-options">
                <label class="payment-opt" [class.selected]="paymentMethod === 'CASH'">
                  <input type="radio" [(ngModel)]="paymentMethod" value="CASH" /> 💵 Espèces
                </label>
                <label class="payment-opt" [class.selected]="paymentMethod === 'CARD'">
                  <input type="radio" [(ngModel)]="paymentMethod" value="CARD" /> 💳 Carte
                </label>
                <label class="payment-opt" [class.selected]="paymentMethod === 'MOBILE_MONEY'">
                  <input type="radio" [(ngModel)]="paymentMethod" value="MOBILE_MONEY" /> 📱 Mobile Money
                </label>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea class="form-control" [(ngModel)]="notes" rows="2"
                        placeholder="Note optionnelle…"></textarea>
            </div>
            <button class="btn btn-success w-100" style="font-size:15px;padding:12px"
                    [disabled]="cart.length === 0 || saving"
                    (click)="submitSale()">
              <span class="material-icons">check_circle</span>
              {{ saving ? 'Traitement…' : 'Valider la vente — ' + (total | number:'1.0-0') + ' FCFA' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sale-layout { display: grid; grid-template-columns: 1fr 380px; gap: 16px; align-items: start; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px;  }
    .product-card {
      border: 1px solid var(--border); border-radius: var(--radius); padding: 12px;
      cursor: pointer; transition: all .15s;
    }
    .product-card:hover:not(.out-of-stock) { border-color: var(--primary); box-shadow: 0 0 0 2px var(--primary-light); }
    .product-card.out-of-stock { opacity: .5; cursor: not-allowed; }
    .cart-items { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
    .cart-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 8px 10px; background: var(--bg); border-radius: var(--radius);
    }
    .cart-item-info { flex: 1; min-width: 0; }
    .cart-item-controls { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .qty-btn {
      width: 26px; height: 26px; border: 1px solid var(--border); background: var(--surface);
      border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: 600;
      display: flex; align-items: center; justify-content: center; transition: all .1s;
    }
    .qty-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
    .qty-btn:disabled { opacity: .4; cursor: not-allowed; }
    .qty-val { min-width: 24px; text-align: center; font-weight: 600; font-size: 13px; }
    .cart-subtotal { font-size: 12px; font-weight: 600; color: var(--text-muted); min-width: 60px; text-align: right; }
    .cart-total {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 12px; background: var(--primary-light); border-radius: var(--radius);
      color: var(--primary-dark);
    }
    .payment-options { display: flex; gap: 8px; }
    .payment-opt {
      flex: 1; padding: 10px; border: 1px solid var(--border); border-radius: var(--radius);
      cursor: pointer; font-size: 12px; font-weight: 500; text-align: center;
      transition: all .15s; display: flex; align-items: center; justify-content: center; gap: 4px;
    }
    .payment-opt input { display: none; }
    .payment-opt.selected { border-color: var(--primary); background: var(--primary-light); color: var(--primary); }
    textarea.form-control { resize: vertical; font-family: inherit; }
    @media (max-width: 900px) {
      .sale-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class SaleFormComponent implements OnInit {
  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  clients: Client[]  = [];
  cart: CartItem[]   = [];
  loadingProducts    = true;
  saving             = false;
  productSearch      = '';
  selectedClientId: number | null = null;
  paymentMethod: PaymentMethod    = 'CASH';
  notes              = '';

  constructor(
    private api: ApiService,
    private toast: ToastService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.api.getProducts().subscribe({
      next: list => {
        this.allProducts     = list;
        this.filteredProducts = list;
        this.loadingProducts  = false;
      },
      error: () => this.loadingProducts = false
    });
    this.api.getClients().subscribe({ next: list => this.clients = list });
  }

  searchProducts(): void {
    const q = this.productSearch.toLowerCase();
    this.filteredProducts = q
      ? this.allProducts.filter(p => p.name.toLowerCase().includes(q) || (p.category ?? '').toLowerCase().includes(q))
      : this.allProducts;
  }

  addToCart(p: Product): void {
    if (p.stockQuantity === 0) return;
    const existing = this.cart.find(i => i.product.id === p.id);
    if (existing) {
      if (existing.quantity < p.stockQuantity) existing.quantity++;
      else this.toast.warning('Stock maximum atteint pour ce produit');
    } else {
      this.cart.push({ product: p, quantity: 1 });
    }
  }

  incQty(item: CartItem): void {
    if (item.quantity < item.product.stockQuantity) item.quantity++;
  }

  decQty(item: CartItem): void {
    if (item.quantity > 1) item.quantity--;
    else this.removeFromCart(item);
  }

  removeFromCart(item: CartItem): void {
    this.cart = this.cart.filter(i => i.product.id !== item.product.id);
  }

  get total(): number {
    return this.cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  }

  submitSale(): void {
    if (this.cart.length === 0) return;
    this.saving = true;

    const req: SaleRequest = {
      clientId:      this.selectedClientId ?? undefined,
      items:         this.cart.map(i => ({ productId: i.product.id, quantity: i.quantity })),
      paymentMethod: this.paymentMethod,
      notes:         this.notes || undefined
    };

    this.api.createSale(req).subscribe({
      next: sale => {
        this.toast.success(`Vente #${sale.id} enregistrée avec succès !`);
        // Téléchargement automatique du reçu
        this.api.downloadReceipt(sale.id).subscribe({
          next: blob => {
            const url = URL.createObjectURL(blob);
            const a   = document.createElement('a');
            a.href    = url; a.download = `recu-vente-${sale.id}.pdf`; a.click();
            URL.revokeObjectURL(url);
          }
        });
        this.router.navigate(['/sales']);
      },
      error: (err) => {
        const msg = err.error?.message || 'Erreur lors de la création de la vente';
        this.toast.error(msg);
        this.saving = false;
      }
    });
  }
}
