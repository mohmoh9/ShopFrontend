// ===== Auth =====
export interface AuthRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  fullName: string;
  role: string;
}

// ===== User =====
export type Role = 'ADMIN' | 'AGENT';

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: Role;
  enabled: boolean;
  createdAt: string;
}

export interface UserRequest {
  username: string;
  password?: string;
  fullName: string;
  email: string;
  role: Role;
}

// ===== Product =====
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  alertThreshold: number;
  category: string;
  imageUrl: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  alertThreshold: number;
  category: string;
  imageUrl?: string;
}

// ===== Stock =====
export interface StockMovement {
  id: number;
  product: Product;
  movementType: 'ENTREE' | 'SORTIE' | 'AJUSTEMENT';
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  reason: string;
  saleId: number;
  createdAt: string;
}

export interface StockAdjustmentRequest {
  quantity: number;
  movementType: 'ENTREE' | 'SORTIE' | 'AJUSTEMENT';
  reason: string;
}

// ===== Client =====
export interface Client {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  active: boolean;
  createdAt: string;
}

export interface ClientRequest {
  fullName: string;
  phone: string;
  email: string;
  address: string;
}

// ===== Sale =====
export type PaymentMethod = 'CASH' | 'CARD' | 'MOBILE_MONEY';

export interface SaleItem {
  id: number;
  product: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: number;
  client: Client | null;
  createdBy: User;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  notes: string;
  saleDate: string;
}

export interface SaleRequest {
  clientId?: number;
  items: { productId: number; quantity: number }[];
  paymentMethod: PaymentMethod;
  notes?: string;
}

// ===== Dashboard =====
export interface DashboardStats {
  salesToday: number;
  revenueToday: number;
  revenueThisMonth: number;
  totalSales: number;
  totalProducts: number;
  totalClients: number;
  totalUsers: number;
  lowStockCount: number;
  lowStockProducts: Product[];
}

// ===== API Error =====
export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string>;
}
