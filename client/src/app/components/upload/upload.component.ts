import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, UploadResponse } from '../../services/product.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 font-sans">
      <div class="mb-6 p-4 bg-white rounded-xl shadow-soft">
        <h2 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500 m-0">
          Bulk Upload Products
        </h2>
      </div>

      <div class="bg-white rounded-xl shadow-soft p-8">
        <!-- File Upload Area -->
        <div class="mb-8">
          <label class="block text-sm font-medium text-gray-700 mb-4">
            Upload CSV or Excel file with products data
          </label>
          
          <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors"
               [class.border-primary-500]="isDragOver"
               (dragover)="onDragOver($event)"
               (dragleave)="onDragLeave($event)"
               (drop)="onDrop($event)">
            
            <svg class="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
            </svg>
            
            <p class="text-gray-600 mb-2">Drag and drop your file here, or</p>
            <input type="file" 
                   class="hidden" 
                   #fileInput
                   accept=".csv,.xlsx,.xls"
                   (change)="onFileSelect($event)">
            <button type="button" 
                    class="btn-secondary"
                    (click)="fileInput.click()">
              Browse Files
            </button>
            
            <p class="text-sm text-gray-500 mt-4">
              Supported formats: CSV, XLSX, XLS (Max size: 10MB)
            </p>
          </div>
          
          <div *ngIf="selectedFile" class="mt-4 p-4 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <span class="text-sm font-medium">{{ selectedFile.name }}</span>
                <span class="text-sm text-gray-500 ml-2">({{ formatFileSize(selectedFile.size) }})</span>
              </div>
              <button type="button" 
                      class="text-red-500 hover:text-red-600"
                      (click)="clearFile()">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Upload Button -->
        <div class="mb-8">
          <button class="btn-primary w-full" 
                  [disabled]="!selectedFile || isUploading"
                  (click)="uploadFile()">
            <span *ngIf="!isUploading">Upload Products</span>
            <span *ngIf="isUploading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading... {{ uploadProgress }}%
            </span>
          </button>
        </div>

        <!-- Upload Results -->
        <div *ngIf="uploadResult" class="space-y-4">
          <!-- Success Message -->
          <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div class="flex">
              <svg class="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <div>
                <h3 class="text-sm font-medium text-green-800">Upload Completed</h3>
                <p class="text-sm text-green-700 mt-1">
                  {{ uploadResult.message }}
                </p>
              </div>
            </div>
          </div>

          <!-- Statistics -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="text-center p-4 bg-blue-50 rounded-lg">
              <div class="text-2xl font-bold text-blue-600">{{ uploadResult.processed }}</div>
              <div class="text-sm text-blue-600">Total Processed</div>
            </div>
            <div class="text-center p-4 bg-green-50 rounded-lg">
              <div class="text-2xl font-bold text-green-600">{{ uploadResult.successful }}</div>
              <div class="text-sm text-green-600">Successful</div>
            </div>
            <div class="text-center p-4 bg-red-50 rounded-lg">
              <div class="text-2xl font-bold text-red-600">{{ uploadResult.failed }}</div>
              <div class="text-sm text-red-600">Failed</div>
            </div>
            <div class="text-center p-4 bg-gray-50 rounded-lg">
              <div class="text-2xl font-bold text-gray-600">
                {{ uploadResult.processed > 0 ? calculateSuccessRate() : 0 }}%
              </div>
              <div class="text-sm text-gray-600">Success Rate</div>
            </div>
          </div>

          <!-- Errors Section -->
          <div *ngIf="uploadResult.errors && uploadResult.errors.length > 0" class="mt-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Errors ({{ uploadResult.errors.length }})</h3>
            <div class="bg-red-50 border border-red-200 rounded-lg overflow-hidden">
              <div class="max-h-60 overflow-y-auto">
                <table class="min-w-full divide-y divide-red-200">
                  <thead class="bg-red-100">
                    <tr>
                      <th class="px-6 py-3 text-left text-xs font-medium text-red-800 uppercase tracking-wider">Row</th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-red-800 uppercase tracking-wider">Error</th>
                    </tr>
                  </thead>
                  <tbody class="bg-red-50 divide-y divide-red-200">
                    <tr *ngFor="let error of uploadResult.errors">
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-red-800">{{ error.row || 'N/A' }}</td>
                      <td class="px-6 py-4 text-sm text-red-800">{{ error.message || error.error }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Template Download -->
        <div class="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 class="text-sm font-medium text-gray-700 mb-3">Download Template</h3>
          <p class="text-sm text-gray-600 mb-4">
            Use our template to ensure your data is formatted correctly:
          </p>
          <div class="flex space-x-3">
            <button class="btn-secondary" (click)="downloadTemplate('csv')">
              <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              CSV Template
            </button>
            <button class="btn-secondary" (click)="downloadTemplate('excel')">
              <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a2 2 0 00-2-2H8a2 2 0 00-2 2v3m3 10h6"></path>
              </svg>
              Excel Template
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class UploadComponent {
  selectedFile: File | null = null;
  isUploading = false;
  uploadProgress = 0;
  uploadResult: UploadResponse | null = null;
  isDragOver = false;

  constructor(private productService: ProductService) {}

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File): void {
    // Validate file type
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(csv|xlsx|xls)$/i)) {
      alert('Please select a valid CSV or Excel file');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    this.selectedFile = file;
    this.uploadResult = null;
  }

  clearFile(): void {
    this.selectedFile = null;
    this.uploadResult = null;
  }

  uploadFile(): void {
    if (!this.selectedFile) return;

    this.isUploading = true;
    this.uploadProgress = 0;

    // Simulate progress
    const progressInterval = setInterval(() => {
      if (this.uploadProgress < 90) {
        this.uploadProgress += Math.random() * 10;
      }
    }, 200);

    this.productService.bulkUpload(this.selectedFile).subscribe({
      next: (result) => {
        clearInterval(progressInterval);
        this.uploadProgress = 100;
        this.uploadResult = result;
        this.isUploading = false;
      },
      error: (error) => {
        clearInterval(progressInterval);
        console.error('Upload failed:', error);
        alert('Upload failed: ' + (error.error?.message || 'Unknown error'));
        this.isUploading = false;
        this.uploadProgress = 0;
      }
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  downloadTemplate(format: 'csv' | 'excel'): void {
    if (format === 'csv') {
      this.productService.getTemplate('csv').subscribe({
        next: (blob) => {
          this.downloadBlob(blob, 'products-template.csv');
        },
        error: (error) => {
          console.error('Failed to download CSV template', error);
          alert('Failed to download CSV template');
        }
      });
    } else if (format === 'excel') {
      this.productService.getTemplate('excel').subscribe({
        next: (blob) => {
          this.downloadBlob(blob, 'products-template.xlsx');
        },
        error: (error) => {
          console.error('Failed to download Excel template', error);
          alert('Failed to download Excel template');
        }
      });
    }
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  calculateSuccessRate(): number {
    if (!this.uploadResult || this.uploadResult.processed === 0) return 0;
    return Math.round((this.uploadResult.successful / this.uploadResult.processed) * 100);
  }
}
