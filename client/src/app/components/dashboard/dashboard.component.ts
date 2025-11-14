import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet
  ],
  template: `
    <div class="flex flex-col h-screen font-sans">
      <header class="sticky top-0 z-50 shadow-soft bg-gradient-to-r from-primary-500 to-secondary-500">
        <nav class="flex items-center justify-between px-6 h-16">
          <h1 class="text-xl font-semibold text-white">Product Management System</h1>
          
          <div class="flex items-center space-x-2">
            <button 
              routerLink="/dashboard/categories" 
              [class]="router.url.includes('/categories') ? 'bg-white/30 text-white font-semibold' : 'text-white font-medium hover:bg-white/20'"
              class="flex items-center px-4 py-2 rounded-lg transition-all duration-300 hover:-translate-y-0.5">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
              Categories
            </button>
            
            <button 
              routerLink="/dashboard/products"
              [class]="router.url.includes('/products') ? 'bg-white/30 text-white font-semibold' : 'text-white font-medium hover:bg-white/20'"
              class="flex items-center px-4 py-2 rounded-lg transition-all duration-300 hover:-translate-y-0.5">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
              Products
            </button>
            
            <button 
              routerLink="/dashboard/upload"
              [class]="router.url.includes('/upload') ? 'bg-white/30 text-white font-semibold' : 'text-white font-medium hover:bg-white/20'"
              class="flex items-center px-4 py-2 rounded-lg transition-all duration-300 hover:-translate-y-0.5">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              Bulk Upload
            </button>
            
            <button 
              routerLink="/dashboard/reports"
              [class]="router.url.includes('/reports') ? 'bg-white/30 text-white font-semibold' : 'text-white font-medium hover:bg-white/20'"
              class="flex items-center px-4 py-2 rounded-lg transition-all duration-300 hover:-translate-y-0.5">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a2 2 0 00-2-2H8a2 2 0 00-2 2v3m3 10h6"></path>
              </svg>
              Reports
            </button>
          </div>

          <div class="relative">
            <button (click)="toggleUserMenu()" class="flex items-center justify-center w-10 h-10 text-white hover:bg-white/10 rounded-lg transition-all duration-300">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
            </button>
            
            <div *ngIf="showUserMenu" class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-large py-2 z-50">
              <button (click)="goToProfile()" class="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                Profile
              </button>
              <button (click)="logout()" class="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
                Logout
              </button>
            </div>
          </div>
        </nav>
      </header>

      <main class="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 to-gray-100 min-h-[calc(100vh-4rem)]">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: []
})
export class DashboardComponent {
  currentUser: any;
  showUserMenu = false;

  constructor(
    private authService: AuthService,
    public router: Router
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  logout(): void {
    this.authService.logout();
    console.log('Logged out successfully');
    this.router.navigate(['/login']);
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  goToProfile(): void {
    this.showUserMenu = false;
    this.router.navigate(['/dashboard/profile']);
  }
}
