import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-header">
          <div class="login-logo">🛍️</div>
          <h1>Ma Boutique</h1>
          <p>Connectez-vous à votre espace</p>
        </div>

        @if (error) {
          <div class="alert alert-danger">{{ error }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">Nom d'utilisateur</label>
            <input
              class="form-control"
              type="text"
              [(ngModel)]="username"
              name="username"
              placeholder="admin"
              autocomplete="username"
              required />
          </div>

          <div class="form-group">
            <label class="form-label">Mot de passe</label>
            <div class="pwd-wrap">
              <input
                class="form-control"
                [type]="showPwd ? 'text' : 'password'"
                [(ngModel)]="password"
                name="password"
                placeholder="••••••••"
                autocomplete="current-password"
                required />
              <button type="button" class="pwd-toggle" (click)="showPwd = !showPwd">
                <span class="material-icons">{{ showPwd ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
          </div>

          <button class="btn btn-primary w-100" type="submit" [disabled]="loading">
            @if (loading) {
              <span class="btn-spinner"></span> Connexion...
            } @else {
              <span class="material-icons">login</span> Se connecter
            }
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%);
      padding: 16px;
    }
    .login-card {
      background: #fff;
      border-radius: 16px;
      padding: 40px;
      width: 100%; max-width: 400px;
      box-shadow: 0 24px 64px rgba(0,0,0,.18);
    }
    .login-header { text-align: center; margin-bottom: 28px; }
    .login-logo { font-size: 48px; margin-bottom: 8px; }
    .login-header h1 { font-size: 22px; font-weight: 700; color: var(--text); }
    .login-header p  { color: var(--text-muted); font-size: 13px; margin-top: 4px; }
    .pwd-wrap { position: relative; }
    .pwd-wrap .form-control { padding-right: 40px; }
    .pwd-toggle {
      position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; color: var(--text-muted);
      padding: 0; display: flex; align-items: center;
    }
    .btn-spinner {
      width: 14px; height: 14px;
      border: 2px solid rgba(255,255,255,.4);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin .7s linear infinite;
      display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  loading  = false;
  showPwd  = false;
  error    = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  onSubmit(): void {
    if (!this.username || !this.password) return;
    this.loading = true;
    this.error   = '';

    this.auth.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.toast.success('Bienvenue !');
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.error   = 'Identifiants incorrects. Veuillez réessayer.';
        this.loading = false;
      }
    });
  }
}
