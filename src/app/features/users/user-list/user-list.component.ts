import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/auth/auth.service';
import { User, UserRequest, Role } from '../../../core/models/models';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <span class="topbar-title">Utilisateurs</span>
      <div class="topbar-actions">
        <button class="btn btn-primary" (click)="openForm()">
          <span class="material-icons">person_add</span> Nouvel utilisateur
        </button>
      </div>
    </div>

    <div class="page-body">
      <div class="card">
        @if (loading) {
          <div class="spinner-wrap"><div class="spinner"></div></div>
        } @else if (users.length === 0) {
          <div class="empty-state">
            <span class="material-icons">manage_accounts</span>
            <p>Aucun utilisateur</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Identifiant</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Créé le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (u of users; track u.id) {
                  <tr>
                    <td>
                      <div class="flex flex-center gap-8">
                        <div class="user-avatar">{{ initials(u) }}</div>
                        <span class="fw-600">{{ u.fullName }}</span>
                      </div>
                    </td>
                    <td class="text-muted">{{ u.username }}</td>
                    <td>{{ u.email || '—' }}</td>
                    <td>
                      <span class="badge" [ngClass]="u.role === 'ADMIN' ? 'badge-primary' : 'badge-gray'">
                        {{ u.role }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="u.enabled ? 'badge-success' : 'badge-danger'">
                        {{ u.enabled ? 'Actif' : 'Désactivé' }}
                      </span>
                    </td>
                    <td class="text-muted text-sm">{{ u.createdAt | date:'dd/MM/yyyy' }}</td>
                    <td>
                      <div class="flex gap-8">
                        <button class="btn btn-sm btn-ghost btn-icon" title="Modifier"
                                (click)="openForm(u)">
                          <span class="material-icons" style="font-size:16px">edit</span>
                        </button>
                        <button class="btn btn-sm btn-ghost btn-icon"
                                [title]="u.enabled ? 'Désactiver' : 'Activer'"
                                (click)="toggleUser(u)"
                                [style.color]="u.enabled ? 'var(--warning)' : 'var(--success)'"
                                [disabled]="u.username === auth.currentUser()?.username">
                          <span class="material-icons" style="font-size:16px">
                            {{ u.enabled ? 'block' : 'check_circle' }}
                          </span>
                        </button>
                        <button class="btn btn-sm btn-ghost btn-icon" title="Supprimer"
                                (click)="deleteUser(u)" style="color:var(--danger)"
                                [disabled]="u.username === auth.currentUser()?.username">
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
            <h3>{{ editing ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur' }}</h3>
            <button class="btn btn-ghost btn-icon" (click)="closeForm()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-group" style="grid-column:1/-1">
                <label class="form-label">Nom complet *</label>
                <input class="form-control" [(ngModel)]="form.fullName" placeholder="Ex: Marie Koné" />
              </div>
              <div class="form-group">
                <label class="form-label">Identifiant *</label>
                <input class="form-control" [(ngModel)]="form.username"
                       [disabled]="!!editing" placeholder="Ex: marie.kone" />
              </div>
              <div class="form-group">
                <label class="form-label">{{ editing ? 'Nouveau mot de passe' : 'Mot de passe *' }}</label>
                <input class="form-control" type="password" [(ngModel)]="form.password"
                       [placeholder]="editing ? 'Laisser vide pour ne pas changer' : 'Minimum 6 caractères'" />
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input class="form-control" type="email" [(ngModel)]="form.email" />
              </div>
              <div class="form-group">
                <label class="form-label">Rôle *</label>
                <select class="form-control" [(ngModel)]="form.role">
                  <option value="AGENT">Agent</option>
                  <option value="ADMIN">Administrateur</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeForm()">Annuler</button>
            <button class="btn btn-primary" (click)="saveUser()" [disabled]="saving">
              {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class UserListComponent implements OnInit {
  users: User[]  = [];
  loading = true;
  saving  = false;
  showForm = false;
  editing: User | null = null;
  form: UserRequest = this.emptyForm();

  constructor(
    private api: ApiService,
    private toast: ToastService,
    public auth: AuthService
  ) {}

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.loading = true;
    this.api.getUsers().subscribe({
      next: list => { this.users = list; this.loading = false; },
      error: ()  => this.loading = false
    });
  }

  openForm(u?: User): void {
    this.editing = u ?? null;
    this.form = u
      ? { username: u.username, fullName: u.fullName, email: u.email, role: u.role }
      : this.emptyForm();
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; }

  saveUser(): void {
    if (!this.form.fullName || !this.form.username) {
      this.toast.error('Nom et identifiant sont obligatoires'); return;
    }
    if (!this.editing && !this.form.password) {
      this.toast.error('Le mot de passe est obligatoire'); return;
    }
    this.saving = true;
    const obs = this.editing
      ? this.api.updateUser(this.editing.id, this.form)
      : this.api.createUser(this.form);

    obs.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Utilisateur modifié' : 'Utilisateur créé');
        this.closeForm(); this.loadUsers(); this.saving = false;
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Erreur lors de l\'enregistrement');
        this.saving = false;
      }
    });
  }

  toggleUser(u: User): void {
    this.api.toggleUser(u.id).subscribe({
      next: () => {
        this.toast.success(u.enabled ? 'Utilisateur désactivé' : 'Utilisateur activé');
        this.loadUsers();
      },
      error: () => this.toast.error('Erreur lors du changement de statut')
    });
  }

  deleteUser(u: User): void {
    if (!confirm(`Supprimer l'utilisateur « ${u.fullName} » ?`)) return;
    this.api.deleteUser(u.id).subscribe({
      next: () => { this.toast.success('Utilisateur supprimé'); this.loadUsers(); },
      error: () => this.toast.error('Erreur lors de la suppression')
    });
  }

  initials(u: User): string {
    return u.fullName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }

  private emptyForm(): UserRequest {
    return { username: '', password: '', fullName: '', email: '', role: 'AGENT' };
  }
}
