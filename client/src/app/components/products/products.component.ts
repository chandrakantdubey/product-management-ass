import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 font-sans">
      <div class="flex justify-between items-center mb-6 p-4 bg-white rounded-xl shadow-soft">
        <h2 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500 m-0">
          Products
        </h2>
        <div class="flex space-x-3">
          <button class="btn-secondary" (click)="exportToCSV()">
            <svg class="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            Export CSV
          </button>
          <button class="btn-secondary" (click)="exportToExcel()">
            <svg class="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a2 2 0 00-2-2H8a2 2 0 00-2 2v3m3 10h6"></path>
            </svg>
            Export Excel
          </button>
          <button class="btn-primary" (click)="openAddDialog()">
            <svg class="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Add Product
          </button>
        </div>
      </div>

      <!-- Search and Filters -->
      <div class="mb-6 p-5 bg-white rounded-xl shadow-soft">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="relative col-span-1 md:col-span-2">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
            <input 
              type="text" 
              (keyup)="applyFilter()" 
              [(ngModel)]="searchTerm"
              placeholder="Search products by name or category..."
              class="input-field w-full pl-10 pr-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
          </div>
          
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
              </svg>
            </div>
            <select [(ngModel)]="selectedCategory" (change)="applyFilter()" class="input-field w-full pl-10 pr-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none">
              <option value="">All Categories</option>
              <option *ngFor="let category of categories" [value]="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
          
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"></path>
              </svg>
            </div>
            <select [(ngModel)]="sortBy" (change)="applyFilter()" class="input-field w-full pl-10 pr-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none">
              <option value="created_at">Sort by Date</option>
              <option value="name">Sort by Name</option>
              <option value="price">Sort by Price</option>
            </select>
          </div>
        </div>
        
        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center space-x-6">
            <label class="flex items-center cursor-pointer">
              <input type="radio" [(ngModel)]="sortOrder" value="ASC" (change)="applyFilter()" class="mr-2 text-primary-500 focus:ring-primary-500">
              <span class="text-sm text-gray-700 flex items-center">
                <svg class="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"></path>
                </svg>
                Low to High
              </span>
            </label>
            <label class="flex items-center cursor-pointer">
              <input type="radio" [(ngModel)]="sortOrder" value="DESC" (change)="applyFilter()" class="mr-2 text-primary-500 focus:ring-primary-500">
              <span class="text-sm text-gray-700 flex items-center">
                <svg class="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4"></path>
                </svg>
                High to Low
              </span>
            </label>
          </div>
          
          <div class="flex items-center space-x-2 text-sm text-gray-500">
            <span *ngIf="isLoading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Searching...
            </span>
            <span *ngIf="!isLoading && total > 0">
              Found {{ total }} products
            </span>
            <span *ngIf="!isLoading && total === 0">
              No products found
            </span>
          </div>
        </div>
      </div>

      <!-- Products Table -->
      <div class="bg-white rounded-xl shadow-soft overflow-hidden">
        <div *ngIf="isLoading" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p class="text-gray-500 mt-2">Loading products...</p>
        </div>

        <table class="w-full" *ngIf="!isLoading">
          <thead class="table-header">
            <tr>
              <th class="px-6 py-4 text-left">ID</th>
              <th class="px-6 py-4 text-left">Name</th>
              <th class="px-6 py-4 text-left">Category</th>
              <th class="px-6 py-4 text-left">Price</th>
              <th class="px-6 py-4 text-left">Unique ID</th>
              <th class="px-6 py-4 text-left">Created</th>
              <th class="px-6 py-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let product of products" class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4">{{ product.id }}</td>
              <td class="px-6 py-4 font-medium">
                <div class="flex items-center">
                  <img *ngIf="product.image" [src]="product.image" [alt]="product.name" class="w-10 h-10 rounded-lg mr-3 object-cover">
                  <div>
                    <div>{{ product.name }}</div>
                    <div class="text-sm text-gray-500">{{ product.unique_id }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <span class="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-sm">
                  {{ product.category_name || 'N/A' }}
                </span>
              </td>
              <td class="px-6 py-4 font-semibold">\${{ formatPrice(product.price) }}</td>
              <td class="px-6 py-4 font-mono text-sm">{{ product.unique_id }}</td>
              <td class="px-6 py-4">{{ formatDate(product.created_at) }}</td>
              <td class="px-6 py-4">
                <button class="text-primary-500 hover:text-primary-600 mr-3" (click)="openEditDialog(product)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                </button>
                <button class="text-red-500 hover:text-red-600" (click)="deleteProduct(product)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div *ngIf="products.length === 0 && !isLoading" class="text-center py-12">
          <svg class="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
          </svg>
          <p class="text-gray-500">No products found</p>
        </div>

        <!-- Pagination -->
        <div *ngIf="totalPages > 1" class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div class="text-sm text-gray-700">
            Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ min(currentPage * pageSize, total) }} of {{ total }} results
          </div>
          <div class="flex space-x-2">
            <button 
              class="px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-50"
              [disabled]="currentPage === 1"
              (click)="changePage(currentPage - 1)">
              Previous
            </button>
            <span class="px-3 py-1 text-sm">Page {{ currentPage }} of {{ totalPages }}</span>
            <button 
              class="px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-50"
              [disabled]="currentPage === totalPages"
              (click)="changePage(currentPage + 1)">
              Next
            </button>
          </div>
        </div>
      </div>

      <!-- Add Product Modal -->
      <div *ngIf="showAddDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold text-gray-900">Add New Product</h3>
            <button (click)="closeAddDialog()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form (ngSubmit)="addProduct()">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input 
                  type="text" 
                  [(ngModel)]="newProductName" 
                  name="productName"
                  required
                  placeholder="Enter product name"
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Price *
                </label>
                <input 
                  type="number" 
                  [(ngModel)]="newProductPrice" 
                  name="productPrice"
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select 
                  [(ngModel)]="newProductCategory" 
                  name="productCategory"
                  required
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option value="">Select a category</option>
                  <option *ngFor="let category of categories" [value]="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <input 
                  type="url" 
                  [(ngModel)]="newProductImage" 
                  name="productImage"
                  placeholder="https://example.com/image.jpg"
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              </div>
            </div>

            <div *ngIf="errorMessage" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p class="text-sm text-red-600">{{ errorMessage }}</p>
            </div>

            <div class="flex justify-end space-x-3 mt-6">
              <button type="button" (click)="closeAddDialog()" class="btn-secondary">
                Cancel
              </button>
              <button type="submit" [disabled]="!newProductName.trim() || !newProductPrice || !newProductCategory || isSubmitting" class="btn-primary">
                <span *ngIf="!isSubmitting">Add Product</span>
                <span *ngIf="isSubmitting" class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Adding...
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Edit Product Modal -->
      <div *ngIf="showEditDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold text-gray-900">Edit Product</h3>
            <button (click)="closeEditDialog()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form (ngSubmit)="updateProduct()">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input 
                  type="text" 
                  [(ngModel)]="editProductName" 
                  name="editProductName"
                  required
                  placeholder="Enter product name"
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Price *
                </label>
                <input 
                  type="number" 
                  [(ngModel)]="editProductPrice" 
                  name="editProductPrice"
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select 
                  [(ngModel)]="editProductCategory" 
                  name="editProductCategory"
                  required
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option value="">Select a category</option>
                  <option *ngFor="let category of categories" [value]="category.id">
                    {{ category.name }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <input 
                  type="url" 
                  [(ngModel)]="editProductImage" 
                  name="editProductImage"
                  placeholder="https://example.com/image.jpg"
                  class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              </div>
            </div>

            <div *ngIf="editErrorMessage" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p class="text-sm text-red-600">{{ editErrorMessage }}</p>
            </div>

            <div class="flex justify-end space-x-3 mt-6">
              <button type="button" (click)="closeEditDialog()" class="btn-secondary">
                Cancel
              </button>
              <button type="submit" [disabled]="!editProductName.trim() || !editProductPrice || !editProductCategory || isSubmitting" class="btn-primary">
                <span *ngIf="!isSubmitting">Update Product</span>
                <span *ngIf="isSubmitting" class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  categories: any[] = [];
  isLoading = false;
  currentPage = 1;
  pageSize = 10;
  total = 0;
  totalPages = 0;
  
  searchTerm = '';
  selectedCategory = '';
  sortBy = 'created_at';
  sortOrder = 'DESC';

  // Modal states
  showAddDialog = false;
  showEditDialog = false;
  isSubmitting = false;
  
  // Form data
  newProductName = '';
  newProductPrice = '';
  newProductImage = '';
  newProductCategory = '';
  
  editProductName = '';
  editProductPrice = '';
  editProductImage = '';
  editProductCategory = '';
  editingProduct: Product | null = null;
  
  // Error messages
  errorMessage = '';
  editErrorMessage = '';

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts(
      this.currentPage,
      this.pageSize,
      this.searchTerm,
      this.sortBy,
      this.sortOrder,
      this.selectedCategory ? parseInt(this.selectedCategory) : undefined
    ).subscribe({
      next: (response: any) => {
        // Handle both response formats: {products: [...], total: ..., totalPages: ...} or [...]
        if (Array.isArray(response)) {
          this.products = response;
          this.total = response.length;
          this.totalPages = Math.ceil(response.length / this.pageSize);
        } else if (response && response.products) {
          this.products = response.products;
          this.total = response.total;
          this.totalPages = response.totalPages;
        } else {
          this.products = [];
          this.total = 0;
          this.totalPages = 0;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load products', error);
        this.products = [];
        this.total = 0;
        this.totalPages = 0;
        this.isLoading = false;
      }
    });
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
      },
      error: (error) => {
        console.error('Failed to load categories', error);
        this.categories = [];
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.loadProducts();
  }

  openAddDialog(): void {
    this.showAddDialog = true;
    this.newProductName = '';
    this.newProductPrice = '';
    this.newProductImage = '';
    this.newProductCategory = '';
    this.errorMessage = '';
  }

  closeAddDialog(): void {
    this.showAddDialog = false;
    this.newProductName = '';
    this.newProductPrice = '';
    this.newProductImage = '';
    this.newProductCategory = '';
    this.errorMessage = '';
  }

  addProduct(): void {
    if (!this.newProductName.trim() || !this.newProductPrice || !this.newProductCategory) {
      this.errorMessage = 'Please fill in all required fields';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const productData = {
      name: this.newProductName.trim(),
      price: parseFloat(this.newProductPrice),
      category_id: parseInt(this.newProductCategory),
      image: this.newProductImage.trim() || undefined
    };

    this.productService.createProduct(productData).subscribe({
      next: () => {
        this.closeAddDialog();
        this.loadProducts(); // Refresh the list
        this.toastService.success('Product added successfully!');
      },
      error: (error) => {
        this.isSubmitting = false;
        const message = error.error?.message || 'Failed to add product';
        this.errorMessage = message;
        this.toastService.error(message);
      }
    });
  }

  openEditDialog(product: Product): void {
    this.showEditDialog = true;
    this.editProductName = product.name;
    this.editProductPrice = product.price.toString();
    this.editProductImage = product.image || '';
    this.editProductCategory = product.category_id.toString();
    this.editingProduct = product;
    this.editErrorMessage = '';
  }

  closeEditDialog(): void {
    this.showEditDialog = false;
    this.editProductName = '';
    this.editProductPrice = '';
    this.editProductImage = '';
    this.editProductCategory = '';
    this.editingProduct = null;
    this.editErrorMessage = '';
  }

  updateProduct(): void {
    if (!this.editingProduct || !this.editProductName.trim() || !this.editProductPrice || !this.editProductCategory) {
      this.editErrorMessage = 'Please fill in all required fields';
      return;
    }

    this.isSubmitting = true;
    this.editErrorMessage = '';

    const productData = {
      name: this.editProductName.trim(),
      price: parseFloat(this.editProductPrice),
      category_id: parseInt(this.editProductCategory),
      image: this.editProductImage.trim() || undefined
    };

    this.productService.updateProduct(this.editingProduct.id, productData).subscribe({
      next: () => {
        this.closeEditDialog();
        this.loadProducts(); // Refresh the list
        this.toastService.success('Product updated successfully!');
      },
      error: (error) => {
        this.isSubmitting = false;
        const message = error.error?.message || 'Failed to update product';
        this.editErrorMessage = message;
        this.toastService.error(message);
      }
    });
  }

  deleteProduct(product: Product): void {
    if (confirm(`Are you sure you want to delete ${product.name}?`)) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          this.toastService.success('Product deleted successfully!');
          this.loadProducts();
        },
        error: (error) => {
          console.error('Failed to delete product', error);
          const message = error.error?.message || 'Failed to delete product';
          this.toastService.error(message);
        }
      });
    }
  }

  exportToCSV(): void {
    this.productService.exportToCSV(this.selectedCategory ? parseInt(this.selectedCategory) : undefined).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `products-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.toastService.success('CSV exported successfully!');
      },
      error: (error) => {
        console.error('Export failed', error);
        this.toastService.error('Failed to export CSV');
      }
    });
  }

  exportToExcel(): void {
    this.productService.exportToExcel(this.selectedCategory ? parseInt(this.selectedCategory) : undefined).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `products-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.toastService.success('Excel exported successfully!');
      },
      error: (error) => {
        console.error('Export failed', error);
        this.toastService.error('Failed to export Excel');
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatPrice(price: number | string): string {
    return Number(price).toFixed(2);
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }
}
