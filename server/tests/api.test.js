const request = require('supertest');
const app = require('../index');
const pool = require('./config/database');

describe('E-commerce API Tests', () => {
  let server;
  let testUser = {
    email: 'test@example.com',
    password: 'testpass123'
  };
  let testToken = '';

  beforeAll(async () => {
    // Start server for testing
    server = app.listen(4001);

    // Clean up test data
    await pool.query('DELETE FROM products WHERE name LIKE $1', ['Test Product%']);
    await pool.query('DELETE FROM categories WHERE name LIKE $1', ['Test Category%']);
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
  });

  afterAll(async () => {
    // Clean up test data
    await pool.query('DELETE FROM products WHERE name LIKE $1', ['Test Product%']);
    await pool.query('DELETE FROM categories WHERE name LIKE $1', ['Test Category%']);
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);

    // Close server and database connection
    server.close();
    await pool.end();
  });

  describe('Authentication', () => {
    test('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'User created successfully');
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.email).toBe(testUser.email);
    });

    test('should login user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(testUser)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('token');

      testToken = response.body.token;
    });

    test('should get user profile', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
    });

    test('should update user profile', async () => {
      const newEmail = 'updated@example.com';
      const response = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ email: newEmail })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Profile updated successfully');
      expect(response.body.user.email).toBe(newEmail);

      // Reset email for other tests
      await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ email: testUser.email });
    });

    test('should change password', async () => {
      const response = await request(app)
        .put('/api/auth/change-password')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          currentPassword: testUser.password,
          newPassword: 'newpassword123'
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Password changed successfully');

      // Reset password for other tests
      await request(app)
        .put('/api/auth/change-password')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          currentPassword: 'newpassword123',
          newPassword: testUser.password
        });
    });
  });

  describe('Categories', () => {
    let testCategoryId;

    test('should create a category', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ name: 'Test Category Electronics' })
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Category created successfully');
      expect(response.body).toHaveProperty('category');
      expect(response.body.category.name).toBe('Test Category Electronics');

      testCategoryId = response.body.category.id;
    });

    test('should get all categories', async () => {
      const response = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('categories');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('totalPages');
      expect(Array.isArray(response.body.categories)).toBe(true);
    });

    test('should get categories for public access', async () => {
      const response = await request(app)
        .get('/api/categories/public')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('should get category by ID', async () => {
      const response = await request(app)
        .get(`/api/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('category');
      expect(response.body).toHaveProperty('productCount');
      expect(response.body.category.id).toBe(testCategoryId);
    });

    test('should update category', async () => {
      const response = await request(app)
        .put(`/api/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({ name: 'Updated Test Category' })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Category updated successfully');
      expect(response.body.category.name).toBe('Updated Test Category');
    });

    test('should delete category', async () => {
      const response = await request(app)
        .delete(`/api/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Category deleted successfully');
    });
  });

  describe('Products', () => {
    let testProductId;
    let testCategoryId;

    beforeAll(async () => {
      // Create a test category for products
      const categoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ name: 'Test Product Category' });

      testCategoryId = categoryResponse.body.category.id;
    });

    test('should create a product', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: 'Test Product Laptop',
          price: 999.99,
          category_id: testCategoryId,
          image: 'https://example.com/laptop.jpg'
        })
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Product created successfully');
      expect(response.body).toHaveProperty('product');
      expect(response.body.product.name).toBe('Test Product Laptop');
      expect(response.body.product.price).toBe(999.99);

      testProductId = response.body.product.id;
    });

    test('should get all products', async () => {
      const response = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('products');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('totalPages');
      expect(Array.isArray(response.body.products)).toBe(true);
    });

    test('should get products for public access', async () => {
      const response = await request(app)
        .get('/api/products/public')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('should get product by ID', async () => {
      const response = await request(app)
        .get(`/api/products/${testProductId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('product');
      expect(response.body.product.id).toBe(testProductId);
    });

    test('should search products', async () => {
      const response = await request(app)
        .get('/api/products?search=laptop')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('products');
      // Should find our test product
      const found = response.body.products.some(p => p.name === 'Test Product Laptop');
      expect(found).toBe(true);
    });

    test('should sort products by price', async () => {
      const response = await request(app)
        .get('/api/products?sortBy=price&sortOrder=DESC')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('products');
      expect(Array.isArray(response.body.products)).toBe(true);
    });

    test('should get products by category', async () => {
      const response = await request(app)
        .get(`/api/products/public/category/${testCategoryId}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('should update product', async () => {
      const response = await request(app)
        .put(`/api/products/${testProductId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          name: 'Updated Test Product',
          price: 1099.99,
          category_id: testCategoryId,
          image: 'https://example.com/updated-laptop.jpg'
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Product updated successfully');
      expect(response.body.product.name).toBe('Updated Test Product');
      expect(response.body.product.price).toBe(1099.99);
    });

    test('should delete product', async () => {
      const response = await request(app)
        .delete(`/api/products/${testProductId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Product deleted successfully');
    });

    afterAll(async () => {
      // Clean up test category
      if (testCategoryId) {
        await request(app)
          .delete(`/api/categories/${testCategoryId}`)
          .set('Authorization', `Bearer ${testToken}`);
      }
    });
  });

  describe('Reports', () => {
    test('should generate CSV report', async () => {
      const response = await request(app)
        .get('/api/reports/products?format=csv')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toContain('attachment');
      expect(response.headers['content-disposition']).toContain('filename');
    });

    test('should generate Excel report', async () => {
      const response = await request(app)
        .get('/api/reports/products?format=xlsx')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.headers['content-type']).toContain('spreadsheetml');
      expect(response.headers['content-disposition']).toContain('attachment');
      expect(response.headers['content-disposition']).toContain('filename');
    });
  });

  describe('Error Handling', () => {
    test('should return 401 for protected routes without token', async () => {
      await request(app)
        .get('/api/categories')
        .expect(401);
    });

    test('should return 400 for invalid data', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ name: '' })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    test('should return 404 for non-existent resources', async () => {
      await request(app)
        .get('/api/categories/99999')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(404);
    });
  });
});
