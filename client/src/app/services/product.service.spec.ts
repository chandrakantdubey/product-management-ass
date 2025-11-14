import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getProducts', () => {
    it('should get products with all parameters', (done) => {
      const mockResponse = {
        products: [
          { id: 1, name: 'Laptop', price: 999.99, unique_id: 'PROD_001' },
          { id: 2, name: 'Phone', price: 599.99, unique_id: 'PROD_002' }
        ],
        total: 2,
        page: 1,
        totalPages: 1
      } as any;

      service.getProducts(1, 10, 'laptop', 'price', 'DESC', 1).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products?page=1&limit=10&sortBy=price&sortOrder=DESC&search=laptop&categoryId=1');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should get products with default parameters', (done) => {
      const mockResponse = {
        products: [],
        total: 0,
        page: 1,
        totalPages: 0
      };

      service.getProducts().subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products?page=1&limit=10&sortBy=created_at&sortOrder=DESC');
      req.flush(mockResponse);
    });
  });

  describe('getProduct', () => {
    it('should get product by ID', (done) => {
      const mockResponse = {
        product: { id: 1, name: 'Laptop', price: 999.99, unique_id: 'PROD_001' }
      } as any;

      service.getProduct(1).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products/1');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('createProduct', () => {
    it('should create a new product', (done) => {
      const productData = {
        name: 'New Laptop',
        price: 1299.99,
        category_id: 1,
        image: 'https://example.com/laptop.jpg'
      };
      const mockResponse = {
        message: 'Product created successfully',
        product: { id: 1, ...productData, unique_id: 'PROD_001' }
      } as any;

      service.createProduct(productData).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(productData);
      req.flush(mockResponse);
    });
  });

  describe('updateProduct', () => {
    it('should update an existing product', (done) => {
      const updateData = {
        name: 'Updated Laptop',
        price: 1399.99,
        category_id: 1
      };
      const mockResponse = {
        message: 'Product updated successfully',
        product: { id: 1, ...updateData, unique_id: 'PROD_001' }
      } as any;

      service.updateProduct(1, updateData).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush(mockResponse);
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product', (done) => {
      const mockResponse = {
        message: 'Product deleted successfully',
        product: { id: 1, name: 'Deleted Product', unique_id: 'PROD_001' }
      } as any;

      service.deleteProduct(1).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(mockResponse);
    });
  });

  describe('getProductsByCategory', () => {
    it('should get products by category', (done) => {
      const mockResponse = {
        products: [
          { id: 1, name: 'Laptop', price: 999.99, category_id: 1 },
          { id: 2, name: 'Mouse', price: 29.99, category_id: 1 }
        ],
        total: 2,
        page: 1,
        totalPages: 1
      } as any;

      service.getProductsByCategory(1, 1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/products/category/1?page=1&limit=10');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('exportToCSV', () => {
    it('should export products to CSV', (done) => {
      const mockBlob = new Blob(['CSV data'], { type: 'text/csv' });

      service.exportToCSV(1).subscribe(response => {
        expect(response).toBeInstanceOf(Blob);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/reports/products?format=csv&categoryId=1');
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');
      req.flush(mockBlob);
    });

    it('should export all products to CSV without category filter', (done) => {
      const mockBlob = new Blob(['CSV data'], { type: 'text/csv' });

      service.exportToCSV().subscribe(response => {
        expect(response).toBeInstanceOf(Blob);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/reports/products?format=csv');
      req.flush(mockBlob);
    });
  });

  describe('exportToExcel', () => {
    it('should export products to Excel', (done) => {
      const mockBlob = new Blob(['Excel data'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      service.exportToExcel(1).subscribe(response => {
        expect(response).toBeInstanceOf(Blob);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/reports/products?format=xlsx&categoryId=1');
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');
      req.flush(mockBlob);
    });
  });

  describe('bulkUpload', () => {
    it('should upload products file', (done) => {
      const mockFile = new File(['product data'], 'products.csv', { type: 'text/csv' });
      const mockResponse = {
        message: 'Bulk upload completed',
        processed: 10,
        successful: 9,
        failed: 1,
        products: [],
        errors: []
      };

      service.bulkUpload(mockFile).subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/upload/products');
      expect(req.request.method).toBe('POST');
      expect(req.request.body instanceof FormData).toBe(true);
      req.flush(mockResponse);
    });
  });

  describe('getTemplate', () => {
    it('should get CSV template', (done) => {
      const mockBlob = new Blob(['template data'], { type: 'text/csv' });

      service.getTemplate('csv').subscribe(response => {
        expect(response).toBeInstanceOf(Blob);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/upload/template?format=csv');
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');
      req.flush(mockBlob);
    });

    it('should get Excel template', (done) => {
      const mockBlob = new Blob(['template data'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      service.getTemplate('excel').subscribe(response => {
        expect(response).toBeInstanceOf(Blob);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/upload/template?format=excel');
      req.flush(mockBlob);
    });
  });
});
