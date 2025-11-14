import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  image: string;
  price: number | string;
  unique_id: string;
  category_id: number;
  category_name?: string;
  category_unique_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UploadResponse {
  message: string;
  processed: number;
  successful: number;
  failed: number;
  products: Product[];
  errors: any[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:3000/api/products';

  constructor(private http: HttpClient) { }

  getProducts(
    page = 1,
    limit = 10,
    search = '',
    sortBy = 'created_at',
    sortOrder = 'DESC',
    categoryId?: number
  ): Observable<ProductResponse> {
    const params: any = {
      page: page.toString(),
      limit: limit.toString(),
      sortBy,
      sortOrder
    };

    if (search) {
      params.search = search;
    }

    if (categoryId) {
      params.categoryId = categoryId.toString();
    }

    return this.http.get<ProductResponse>(this.apiUrl, { params });
  }

  getProduct(id: number): Observable<{ product: Product }> {
    return this.http.get<{ product: Product }>(`${this.apiUrl}/${id}`);
  }

  createProduct(product: Partial<Product>): Observable<{ message: string; product: Product }> {
    return this.http.post<{ message: string; product: Product }>(this.apiUrl, product);
  }

  updateProduct(id: number, product: Partial<Product>): Observable<{ message: string; product: Product }> {
    return this.http.put<{ message: string; product: Product }>(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: number): Observable<{ message: string; product: Product }> {
    return this.http.delete<{ message: string; product: Product }>(`${this.apiUrl}/${id}`);
  }

  getProductsByCategory(categoryId: number, page = 1, limit = 10): Observable<ProductResponse> {
    const params = {
      page: page.toString(),
      limit: limit.toString()
    };
    return this.http.get<ProductResponse>(`${this.apiUrl}/category/${categoryId}`, { params });
  }

  exportToCSV(categoryId?: number): Observable<Blob> {
    const params: any = {};
    if (categoryId) {
      params.categoryId = categoryId.toString();
    }
    return this.http.get(`http://localhost:3000/api/reports/products?format=csv`, { 
      params, 
      responseType: 'blob' 
    });
  }

  exportToExcel(categoryId?: number): Observable<Blob> {
    const params: any = {};
    if (categoryId) {
      params.categoryId = categoryId.toString();
    }
    return this.http.get(`http://localhost:3000/api/reports/products?format=xlsx`, { 
      params, 
      responseType: 'blob' 
    });
  }

  bulkUpload(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UploadResponse>(`http://localhost:3000/api/upload/products`, formData);
  }

  getTemplate(format: 'csv' | 'excel'): Observable<Blob> {
    return this.http.get(`http://localhost:3000/api/upload/template?format=${format}`, { 
      responseType: 'blob' 
    });
  }
}
