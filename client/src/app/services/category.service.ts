import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Category {
  id: number;
  name: string;
  unique_id: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryResponse {
  categories: Category[];
  total: number;
  page: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = 'http://localhost:3000/api/categories';

  constructor(private http: HttpClient) { }

  getCategories(page = 1, limit = 10, search = ''): Observable<CategoryResponse> {
    const params = {
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search })
    };
    return this.http.get<CategoryResponse>(this.apiUrl, { params });
  }

  getCategoriesForSelect(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/select`);
  }

  getCategory(id: number): Observable<{ category: Category; productCount: number }> {
    return this.http.get<{ category: Category; productCount: number }>(`${this.apiUrl}/${id}`);
  }

  createCategory(name: string): Observable<{ message: string; category: Category }> {
    return this.http.post<{ message: string; category: Category }>(this.apiUrl, { name });
  }

  updateCategory(id: number, name: string): Observable<{ message: string; category: Category }> {
    return this.http.put<{ message: string; category: Category }>(`${this.apiUrl}/${id}`, { name });
  }

  deleteCategory(id: number): Observable<{ message: string; category: Category }> {
    return this.http.delete<{ message: string; category: Category }>(`${this.apiUrl}/${id}`);
  }
}
