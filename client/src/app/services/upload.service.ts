import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UploadTemplate {
  message: string;
  template: any[];
  instructions: {
    required_fields: string[];
    optional_fields: string[];
    notes: string[];
  };
}

export interface UploadResponse {
  message: string;
  processed: number;
  successful: number;
  failed: number;
  products: any[];
  errors: any[];
}

export interface AsyncUploadResponse {
  message: string;
  jobId: string;
  status: string;
  note: string;
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private apiUrl = 'http://localhost:3000/api/upload';

  constructor(private http: HttpClient) { }

  getUploadTemplate(): Observable<UploadTemplate> {
    return this.http.get<UploadTemplate>(`${this.apiUrl}/template`);
  }

  uploadProducts(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UploadResponse>(`${this.apiUrl}/products`, formData);
  }

  uploadProductsAsync(file: File): Observable<AsyncUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<AsyncUploadResponse>(`${this.apiUrl}/products/async`, formData);
  }
}
