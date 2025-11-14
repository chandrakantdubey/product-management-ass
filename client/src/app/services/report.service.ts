import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ReportStatusResponse {
  jobId: string;
  status: string;
  message: string;
}

export interface AsyncReportResponse {
  message: string;
  jobId: string;
  format: string;
  status: string;
  note: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = 'http://localhost:3000/api/reports';

  constructor(private http: HttpClient) { }

  generateProductReport(format: 'csv' | 'xlsx', categoryId?: number): Observable<Blob> {
    const params: any = { format };
    if (categoryId) {
      params.categoryId = categoryId.toString();
    }
    return this.http.get(`${this.apiUrl}/products`, { 
      params, 
      responseType: 'blob' 
    });
  }

  generateProductReportAsync(format: 'csv' | 'xlsx', categoryId?: number): Observable<AsyncReportResponse> {
    const params: any = { format };
    if (categoryId) {
      params.categoryId = categoryId.toString();
    }
    return this.http.get<AsyncReportResponse>(`${this.apiUrl}/products/async`, { params });
  }

  getReportStatus(jobId: string): Observable<ReportStatusResponse> {
    return this.http.get<ReportStatusResponse>(`${this.apiUrl}/status/${jobId}`);
  }

  downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
