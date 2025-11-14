import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService, Category } from '../../services/category.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 font-sans">
      <div class="flex justify-between items-center mb-6 p-4 bg-white rounded-xl shadow-soft">
        <h2 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500 m-0">
          Categories
        </h2>
        <button class="btn-primary" (click)="openAddDialog()">
          <svg class="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Add Category
        </button>
      </div>

      <div class="mb-6 p-5 bg-white rounded-xl shadow-soft">
        <input 
          type="text" 
          (keyup)="applyFilter($event)" 
          placeholder="Search by name"
          class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none">
      </div>

      <div class="bg-white rounded-xl shadow-soft overflow-hidden">
        <table class="w-full">
          <thead class="table-header">
            <tr>
              <th class="px-6 py-4 text-left">ID</th>
              <th class="px-6 py-4 text-left">Name</th>
              <th class="px-6 py-4 text-left">Unique ID</th>
              <th class="px-6 py-4 text-left">Created</th>
              <th class="px-6 py-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let category of filteredCategories" class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4">{{ category.id }}</td>
              <td class="px-6 py-4 font-medium">{{ category.name }}</td>
              <td class="px-6 py-4">{{ category.unique_id }}</td>
              <td class="px-6 py-4">{{ formatDate(category.created_at) }}</td>
              <td class="px-6 py-4">
                <button class="text-primary-500 hover:text-primary-600 mr-3" (click)="openEditDialog(category)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                </button>
                <button class="text-red-500 hover:text-red-600" (click)="deleteCategory(category)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div *ngIf="categories.length === 0" class="text-center py-12">
          <svg class="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
          </svg>
          <p class="text-gray-500">No categories found</p>
        </div>
      </div>

      <!-- Add Category Modal -->
      <div *ngIf="showAddDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold text-gray-900">Add New Category</h3>
            <button (click)="closeAddDialog()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form (ngSubmit)="addCategory()">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Category Name *
              </label>
              <input 
                type="text" 
                [(ngModel)]="newCategoryName" 
                name="categoryName"
                required
                placeholder="Enter category name"
                class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <div *ngIf="errorMessage" class="mt-2 text-sm text-red-600">
                {{ errorMessage }}
              </div>
            </div>

            <div class="flex justify-end space-x-3">
              <button type="button" (click)="closeAddDialog()" class="btn-secondary">
                Cancel
              </button>
              <button type="submit" [disabled]="!newCategoryName.trim() || isSubmitting" class="btn-primary">
                <span *ngIf="!isSubmitting">Add Category</span>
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

      <!-- Edit Category Modal -->
      <div *ngIf="showEditDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold text-gray-900">Edit Category</h3>
            <button (click)="closeEditDialog()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form (ngSubmit)="updateCategory()">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Category Name *
              </label>
              <input 
                type="text" 
                [(ngModel)]="editCategoryName" 
                name="editCategoryName"
                required
                placeholder="Enter category name"
                class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <div *ngIf="editErrorMessage" class="mt-2 text-sm text-red-600">
                {{ editErrorMessage }}
              </div>
            </div>

            <div class="flex justify-end space-x-3">
              <button type="button" (click)="closeEditDialog()" class="btn-secondary">
                Cancel
              </button>
              <button type="submit" [disabled]="!editCategoryName.trim() || isSubmitting" class="btn-primary">
                <span *ngIf="!isSubmitting">Update Category</span>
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
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  isLoading = false;

  // Modal states
  showAddDialog = false;
  showEditDialog = false;
  isSubmitting = false;
  
  // Form data
  newCategoryName = '';
  editCategoryName = '';
  editingCategory: Category | null = null;
  
  // Error messages
  errorMessage = '';
  editErrorMessage = '';

  constructor(
    private categoryService: CategoryService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;
    this.categoryService.getCategories(1, 100).subscribe({
      next: (response: any) => {
        console.log('Categories response:', response);
        
        // Handle both response formats: {categories: [...]} or [...]
        if (Array.isArray(response)) {
          this.categories = response;
        } else if (response && response.categories) {
          this.categories = response.categories;
        } else {
          this.categories = [];
        }
        
        this.filteredCategories = [...this.categories];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load categories', error);
        this.categories = [];
        this.filteredCategories = [];
        this.isLoading = false;
        
        // Show auth error to user
        if (error.status === 401) {
          this.errorMessage = 'Please log in to access categories';
        } else {
          this.errorMessage = 'Failed to load categories. Please try again.';
        }
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filteredCategories = this.categories.filter(category =>
      category.name.toLowerCase().includes(filterValue.toLowerCase()) ||
      category.unique_id.toLowerCase().includes(filterValue.toLowerCase())
    );
  }

  openAddDialog(): void {
    this.showAddDialog = true;
    this.newCategoryName = '';
    this.errorMessage = '';
  }

  closeAddDialog(): void {
    this.showAddDialog = false;
    this.newCategoryName = '';
    this.errorMessage = '';
  }

  addCategory(): void {
    if (!this.newCategoryName.trim()) {
      this.errorMessage = 'Category name is required';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.categoryService.createCategory(this.newCategoryName.trim()).subscribe({
      next: () => {
        this.closeAddDialog();
        this.loadCategories(); // Refresh the list
        this.toastService.success('Category added successfully!');
      },
      error: (error) => {
        this.isSubmitting = false;
        const message = error.error?.message || 'Failed to add category';
        this.errorMessage = message;
        this.toastService.error(message);
      }
    });
  }

  openEditDialog(category: Category): void {
    this.showEditDialog = true;
    this.editCategoryName = category.name;
    this.editingCategory = category;
    this.editErrorMessage = '';
  }

  closeEditDialog(): void {
    this.showEditDialog = false;
    this.editCategoryName = '';
    this.editingCategory = null;
    this.editErrorMessage = '';
  }

  updateCategory(): void {
    if (!this.editingCategory || !this.editCategoryName.trim()) {
      this.editErrorMessage = 'Category name is required';
      return;
    }

    this.isSubmitting = true;
    this.editErrorMessage = '';

    this.categoryService.updateCategory(this.editingCategory.id, this.editCategoryName.trim()).subscribe({
      next: () => {
        this.closeEditDialog();
        this.loadCategories(); // Refresh the list
        this.toastService.success('Category updated successfully!');
      },
      error: (error) => {
        this.isSubmitting = false;
        const message = error.error?.message || 'Failed to update category';
        this.editErrorMessage = message;
        this.toastService.error(message);
      }
    });
  }

  deleteCategory(category: Category): void {
    if (confirm(`Are you sure you want to delete ${category.name}?`)) {
      this.categoryService.deleteCategory(category.id).subscribe({
        next: () => {
          this.toastService.success('Category deleted successfully!');
          this.loadCategories();
        },
        error: (error) => {
          console.error('Failed to delete category', error);
          const message = error.error?.message || 'Failed to delete category';
          this.toastService.error(message);
        }
      });
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }
}
