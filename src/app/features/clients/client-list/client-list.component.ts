import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Client, ClientRequest } from '../../../core/models/models';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <span class="topbar-title">Clients</span>
      <div class="topbar-actions">
        <button class="btn btn-primary" (click)="openForm()">
          <span class="material-icons">person_add</span> Nouveau client
        </button>
      </div>
    </div>

    <div class="page-body">
      <div class="card">
        <div class="search-bar">
          <div class="search-input-wrap">
            <span class="material-icons">search</span>
            <input placeholder="Rechercher un client…" [(ngModel)]="searchTerm"
                   (input)="onSearch()" />
          </div>
          <button class="btn btn-outline" (click)="loadClients()">
            <span class="material-icons">refresh</span>
          </button>
        </div>

        @if (loading) {
          <div class="spinner-wrap"><div class="spinner"></div></div>
        } @else if (clients.length === 0) {
          <div class="empty-state">
            <span class="material-icons">people</span>
            <p>Aucun client trouvé</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Téléphone</th>
                  <th>Email</th>
                  <th>Adresse</th>
                  <th>Depuis le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of clients; track c.id) {
                  <tr>
                    <td class="fw-600">{{ c.fullName }}</td>
                    <td>{{ c.phone || '—' }}</td>
                    <td>{{ c.email || '—' }}</td>
                    <td>{{ c.address || '—' }}</td>
                    <td class="text-muted text-sm">{{ c.createdAt | date:'dd/MM/yyyy' }}</td>
                    <td>
                      <div class="flex gap-8">
                        <button class="btn btn-sm btn-ghost btn-icon" title="Modifier"
                                (click)="openForm(c)">
                          <span class="material-icons" style="font-size:16px">edit</span>
                        </button>
                        <button class="btn btn-sm btn-ghost btn-icon" title="Supprimer"
                                (click)="deleteClient(c)" style="color:var(--danger)">
                          <span class="material-icons" style="font-size:16px">delete</span>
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

    <!-- Modal -->
    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editing ? 'Modifier le client' : 'Nouveau client' }}</h3>
            <button class="btn btn-ghost btn-icon" (click)="closeForm()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Nom complet *</label>
              <input class="form-control" [(ngModel)]="form.fullName" placeholder="Ex: Jean Dupont" />
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Téléphone</label>
                <input class="form-control" [(ngModel)]="form.phone" placeholder="Ex: +225 07 00 00 00" />
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input class="form-control" type="email" [(ngModel)]="form.email" placeholder="jean@email.com" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Adresse</label>
              <input class="form-control" [(ngModel)]="form.address" placeholder="Ex: Abidjan, Cocody" />
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeForm()">Annuler</button>
            <button class="btn btn-primary" (click)="saveClient()" [disabled]="saving">
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ClientListComponent implements OnInit {
  clients: Client[] = [];
  loading    = true;
  saving     = false;
  searchTerm = '';
  showForm   = false;
  editing: Client | null = null;
  form: ClientRequest = this.emptyForm();

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit(): void { this.loadClients(); }

  loadClients(): void {
    this.loading = true;
    this.api.getClients(this.searchTerm || undefined).subscribe({
      next: list => { this.clients = list; this.loading = false; },
      error: ()  => this.loading = false
    });
  }

  onSearch(): void { this.loadClients(); }

  openForm(c?: Client): void {
    this.editing = c ?? null;
    this.form = c
      ? { fullName: c.fullName, phone: c.phone, email: c.email, address: c.address }
      : this.emptyForm();
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; }

  saveClient(): void {
    if (!this.form.fullName) { this.toast.error('Le nom est obligatoire'); return; }
    this.saving = true;
    const obs = this.editing
      ? this.api.updateClient(this.editing.id, this.form)
      : this.api.createClient(this.form);

    obs.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Client modifié' : 'Client créé');
        this.closeForm(); this.loadClients(); this.saving = false;
      },
      error: () => { this.toast.error('Erreur lors de l\'enregistrement'); this.saving = false; }
    });
  }

  deleteClient(c: Client): void {
    if (!confirm(`Supprimer le client « ${c.fullName} » ?`)) return;
    this.api.deleteClient(c.id).subscribe({
      next: () => { this.toast.success('Client supprimé'); this.loadClients(); },
      error: () => this.toast.error('Erreur lors de la suppression')
    });
  }

  private emptyForm(): ClientRequest {
    return { fullName: '', phone: '', email: '', address: '' };
  }
}
