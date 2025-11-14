import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CategoryService]
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCategories', () => {
    it('should get categories with pagination', (done) => {
      const mockResponse = {
        categories: [
          { id: 1, name: 'Electronics', unique_id: 'CAT_001' },
          { id: 2, name: 'Books', unique_id: 'CAT_002' }
        ],
        total: 2,
        page: 1,
        totalPages: 1
      } as any;

      service.getCategories(1, 10, 'search').subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories?page=1&limit=10&search=search');
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('page')).toBe('1');
      expect(req.request.params.get('limit')).toBe('10');
      expect(req.request.params.get('search')).toBe('search');
      req.flush(mockResponse);
    });

    it('should handle empty search parameter', (done) => {
      const mockResponse = {
        categories: [],
        total: 0,
        page: 1,
        totalPages: 0
      };

      service.getCategories(1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories?page=1&limit=10');
      req.flush(mockResponse);
    });
  });

  describe('getCategoriesForSelect', () => {
    it('should get categories for select dropdown', (done) => {
      const mockCategories = [
        { id: 1, name: 'Electronics', unique_id: 'CAT_001' },
        { id: 2, name: 'Books', unique_id: 'CAT_002' }
      ] as any;

      service.getCategoriesForSelect().subscribe(response => {
        expect(response).toEqual(mockCategories);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories/select');
      expect(req.request.method).toBe('GET');
      req.flush(mockCategories);
    });
  });

  describe('getCategory', () => {
    it('should get category by ID', (done) => {
      const mockResponse = {
        category: { id: 1, name: 'Electronics', unique_id: 'CAT_001' },
        productCount: 5
      } as any;

      service.getCategory(1).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories/1');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('createCategory', () => {
    it('should create a new category', (done) => {
      const mockResponse = {
        message: 'Category created successfully',
        category: { id: 1, name: 'New Category', unique_id: 'CAT_001' }
      } as any;

      service.createCategory('New Category').subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name: 'New Category' });
      req.flush(mockResponse);
    });
  });

  describe('updateCategory', () => {
    it('should update an existing category', (done) => {
      const mockResponse = {
        message: 'Category updated successfully',
        category: { id: 1, name: 'Updated Category', unique_id: 'CAT_001' }
      } as any;

      service.updateCategory(1, 'Updated Category').subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ name: 'Updated Category' });
      req.flush(mockResponse);
    });
  });

  describe('deleteCategory', () => {
    it('should delete a category', (done) => {
      const mockResponse = {
        message: 'Category deleted successfully',
        category: { id: 1, name: 'Deleted Category', unique_id: 'CAT_001' }
      } as any;

      service.deleteCategory(1).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/categories/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(mockResponse);
    });
  });
});
