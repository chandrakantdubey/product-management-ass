import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 font-sans">
      <div class="mb-6 p-4 bg-white rounded-xl shadow-soft">
        <h2 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500 m-0">
          Reports & Analytics
        </h2>
      </div>

      <!-- Export Options -->
      <div class="bg-white rounded-xl shadow-soft p-8 mb-6">
        <h3 class="text-lg font-medium text-gray-900 mb-6">Export Product Reports</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- CSV Export -->
          <div class="border border-gray-200 rounded-lg p-6 hover:border-primary-300 transition-colors">
            <div class="flex items-center mb-4">
              <svg class="w-8 h-8 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a2 2 0 00-2-2H8a2 2 0 00-2 2v3m3 10h6"></path>
              </svg>
              <div>
                <h4 class="text-base font-medium text-gray-900">CSV Export</h4>
                <p class="text-sm text-gray-500">Comma-separated values format</p>
              </div>
            </div>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Filter by Category</label>
                <select [(ngModel)]="csvCategoryId" class="input-field w-full">
                  <option value="">All Categories</option>
                  <option *ngFor="let category of categories" [value]="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>
              
              <button class="btn-primary w-full" (click)="exportToCSV()" [disabled]="isExporting">
                <span *ngIf="!isExporting">Download CSV</span>
                <span *ngIf="isExporting" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </span>
              </button>
            </div>
          </div>

          <!-- Excel Export -->
          <div class="border border-gray-200 rounded-lg p-6 hover:border-primary-300 transition-colors">
            <div class="flex items-center mb-4">
              <svg class="w-8 h-8 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a2 2 0 00-2-2H8a2 2 0 00-2 2v3m3 10h6"></path>
              </svg>
              <div>
                <h4 class="text-base font-medium text-gray-900">Excel Export</h4>
                <p class="text-sm text-gray-500">Microsoft Excel format</p>
              </div>
            </div>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Filter by Category</label>
                <select [(ngModel)]="excelCategoryId" class="input-field w-full">
                  <option value="">All Categories</option>
                  <option *ngFor="let category of categories" [value]="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>
              
              <button class="btn-primary w-full" (click)="exportToExcel()" [disabled]="isExporting">
                <span *ngIf="!isExporting">Download Excel</span>
                <span *ngIf="isExporting" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Statistics Dashboard -->
      <div class="bg-white rounded-xl shadow-soft p-8">
        <h3 class="text-lg font-medium text-gray-900 mb-6">Quick Statistics</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-3">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
            <div class="text-2xl font-bold text-gray-900">{{ totalProducts }}</div>
            <div class="text-sm text-gray-500">Total Products</div>
          </div>
          
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-3">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
            </div>
            <div class="text-2xl font-bold text-gray-900">{{ totalCategories }}</div>
            <div class="text-sm text-gray-500">Categories</div>
          </div>
          
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-lg mb-3">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="text-2xl font-bold text-gray-900">\${{ averagePrice.toFixed(2) }}</div>
            <div class="text-sm text-gray-500">Average Price</div>
          </div>
          
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-3">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
            </div>
            <div class="text-2xl font-bold text-gray-900">\${{ totalValue.toFixed(2) }}</div>
            <div class="text-sm text-gray-500">Total Value</div>
          </div>
        </div>

        <!-- Category Breakdown -->
        <div class="mt-8">
          <h4 class="text-md font-medium text-gray-900 mb-4">Products by Category</h4>
          <div class="space-y-3">
            <div *ngFor="let category of categoryStats" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-primary-500 rounded-full mr-3"></div>
                <span class="text-sm font-medium text-gray-700">{{ category.name }}</span>
              </div>
              <div class="flex items-center space-x-4">
                <span class="text-sm text-gray-500">{{ category.count }} products</span>
                <span class="text-sm font-medium text-gray-900">\${{ category.totalValue.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ReportsComponent {
  categories: any[] = [];
  categoryStats: any[] = [];
  totalProducts = 0;
  totalCategories = 0;
  averagePrice = 0;
  totalValue = 0;
  
  csvCategoryId = '';
  excelCategoryId = '';
  isExporting = false;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadStatistics();
  }

  loadCategories(): void {
    this.categoryService.getCategories(1, 100).subscribe({
      next: (response: any) => {
        // Handle both response formats: {categories: [...]} or [...]
        if (Array.isArray(response)) {
          this.categories = response;
        } else if (response && response.categories) {
          this.categories = response.categories;
        } else {
          this.categories = [];
        }
        this.totalCategories = this.categories.length;
      },
      error: (error) => {
        console.error('Failed to load categories', error);
        this.categories = [];
        this.totalCategories = 0;
      }
    });
  }

  loadStatistics(): void {
    // Load all products to calculate statistics
    this.productService.getProducts(1, 1000).subscribe({
      next: (response: any) => {
        // Handle both response formats: {products: [...]} or [...]
        let products: any[] = [];
        if (Array.isArray(response)) {
          products = response;
        } else if (response && response.products) {
          products = response.products;
        }
        this.calculateStatistics(products);
      },
      error: (error) => {
        console.error('Failed to load products for statistics', error);
        this.calculateStatistics([]);
      }
    });
  }

  calculateStatistics(products: any[]): void {
    this.totalProducts = products.length;
    
    if (products.length > 0) {
      const totalPrice = products.reduce((sum, product) => sum + Number(product.price), 0);
      this.averagePrice = totalPrice / products.length;
      this.totalValue = totalPrice;
      
      // Calculate category statistics
      const categoryMap = new Map();
      products.forEach(product => {
        const categoryName = product.category_name || 'Uncategorized';
        if (!categoryMap.has(categoryName)) {
          categoryMap.set(categoryName, { count: 0, totalValue: 0 });
        }
        const stats = categoryMap.get(categoryName);
        stats.count++;
        stats.totalValue += Number(product.price);
      });
      
      this.categoryStats = Array.from(categoryMap.entries()).map(([name, stats]) => ({
        name,
        count: stats.count,
        totalValue: stats.totalValue
      }));
    }
  }

  exportToCSV(): void {
    this.isExporting = true;
    const categoryId = this.csvCategoryId ? parseInt(this.csvCategoryId) : undefined;
    
    this.productService.exportToCSV(categoryId).subscribe({
      next: (blob) => {
        this.downloadFile(blob, 'products-report.csv');
        this.isExporting = false;
      },
      error: (error) => {
        console.error('Failed to export CSV', error);
        alert('Failed to export CSV: ' + (error.error?.message || 'Unknown error'));
        this.isExporting = false;
      }
    });
  }

  exportToExcel(): void {
    this.isExporting = true;
    const categoryId = this.excelCategoryId ? parseInt(this.excelCategoryId) : undefined;
    
    this.productService.exportToExcel(categoryId).subscribe({
      next: (blob) => {
        this.downloadFile(blob, 'products-report.xlsx');
        this.isExporting = false;
      },
      error: (error) => {
        console.error('Failed to export Excel', error);
        alert('Failed to export Excel: ' + (error.error?.message || 'Unknown error'));
        this.isExporting = false;
      }
    });
  }

  private downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
