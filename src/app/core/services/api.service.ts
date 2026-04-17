import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  User, UserRequest, Product, ProductRequest,
  StockMovement, StockAdjustmentRequest,
  Client, ClientRequest,
  Sale, SaleRequest,
  DashboardStats
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ===== Users =====
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/users`);
  }
  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.base}/users/${id}`);
  }
  createUser(req: UserRequest): Observable<User> {
    return this.http.post<User>(`${this.base}/users`, req);
  }
  updateUser(id: number, req: UserRequest): Observable<User> {
    return this.http.put<User>(`${this.base}/users/${id}`, req);
  }
  toggleUser(id: number): Observable<void> {
    return this.http.patch<void>(`${this.base}/users/${id}/toggle`, {});
  }
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/users/${id}`);
  }

  // ===== Products =====
  getProducts(search?: string, category?: string): Observable<Product[]> {
    let params = new HttpParams();
    if (search)   params = params.set('search', search);
    if (category) params = params.set('category', category);
    return this.http.get<Product[]>(`${this.base}/products`, { params });
  }
  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/products/${id}`);
  }
  createProduct(req: ProductRequest): Observable<Product> {
    return this.http.post<Product>(`${this.base}/products`, req);
  }
  updateProduct(id: number, req: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.base}/products/${id}`, req);
  }
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/products/${id}`);
  }
  getLowStockProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/products/stock/low`);
  }
  increaseStock(id: number, req: StockAdjustmentRequest): Observable<Product> {
    return this.http.post<Product>(`${this.base}/products/${id}/stock/increase`, req);
  }
  adjustStock(id: number, req: StockAdjustmentRequest): Observable<Product> {
    return this.http.post<Product>(`${this.base}/products/${id}/stock/adjust`, req);
  }
  getStockMovements(id: number): Observable<StockMovement[]> {
    return this.http.get<StockMovement[]>(`${this.base}/products/${id}/stock/movements`);
  }

  // ===== Clients =====
  getClients(search?: string): Observable<Client[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Client[]>(`${this.base}/clients`, { params });
  }
  getClient(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.base}/clients/${id}`);
  }
  createClient(req: ClientRequest): Observable<Client> {
    return this.http.post<Client>(`${this.base}/clients`, req);
  }
  updateClient(id: number, req: ClientRequest): Observable<Client> {
    return this.http.put<Client>(`${this.base}/clients/${id}`, req);
  }
  deleteClient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/clients/${id}`);
  }

  // ===== Sales =====
  getSales(): Observable<Sale[]> {
    return this.http.get<Sale[]>(`${this.base}/sales`);
  }
  getSale(id: number): Observable<Sale> {
    return this.http.get<Sale>(`${this.base}/sales/${id}`);
  }
  getSalesByClient(clientId: number): Observable<Sale[]> {
    return this.http.get<Sale[]>(`${this.base}/sales/client/${clientId}`);
  }
  createSale(req: SaleRequest): Observable<Sale> {
    return this.http.post<Sale>(`${this.base}/sales`, req);
  }
  downloadReceipt(id: number): Observable<Blob> {
    return this.http.get(`${this.base}/sales/${id}/receipt`,
      { responseType: 'blob' });
  }

  // ===== Stats =====
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.base}/stats/dashboard`);
  }
}
