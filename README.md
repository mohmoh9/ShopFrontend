# Shop Frontend — Angular 17

Application de gestion de boutique — Frontend Angular standalone.

## Prérequis

- Node.js 18+
- Angular CLI 17 : `npm install -g @angular/cli`

## Installation

```bash
npm install
```

## Démarrage

```bash
ng serve
# → http://localhost:4200
```

## Connexion par défaut

| Champ    | Valeur   |
|----------|----------|
| Username | `admin`  |
| Password | `admin123` |

## Structure

```
src/app/
├── core/
│   ├── auth/          → AuthService, AuthGuard, AdminGuard
│   ├── interceptors/  → JwtInterceptor (injecte Bearer token)
│   ├── models/        → Interfaces TypeScript
│   └── services/      → ApiService, ToastService
├── features/
│   ├── auth/login/    → Page de connexion
│   ├── dashboard/     → Tableau de bord avec stats
│   ├── products/      → CRUD produits + gestion stock
│   ├── clients/       → CRUD clients
│   ├── sales/         → Création vente (panier) + historique + reçu PDF
│   └── users/         → Gestion utilisateurs (ADMIN uniquement)
└── shared/
    └── components/
        ├── layout/    → Sidebar + navigation
        └── toast/     → Notifications
```

## Variables d'environnement

Modifier `src/environments/environment.ts` :

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

## Build production

```bash
ng build --configuration production
```
