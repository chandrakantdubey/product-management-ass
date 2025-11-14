const pool = require('../config/database');

class Product {
  static async create(productData) {
    const { name, image, price, category_id } = productData;
    
    // Generate unique ID
    const uniqueIdQuery = 'SELECT generate_unique_id($1) as unique_id';
    const uniqueIdResult = await pool.query(uniqueIdQuery, ['PROD']);
    const uniqueId = uniqueIdResult.rows[0].unique_id;
    
    const query = `
      INSERT INTO products (name, image, price, unique_id, category_id) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING id, name, image, price, unique_id, category_id, created_at
    `;
    
    try {
      const result = await pool.query(query, [name, image, price, uniqueId, category_id]);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23503') {
        throw new Error('Invalid category ID');
      }
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT p.*, c.name as category_name, c.unique_id as category_unique_id 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByUniqueId(uniqueId) {
    const query = `
      SELECT p.*, c.name as category_name, c.unique_id as category_unique_id 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.unique_id = $1
    `;
    const result = await pool.query(query, [uniqueId]);
    return result.rows[0];
  }

  static async getAll(page = 1, limit = 10, search = '', sortBy = 'created_at', sortOrder = 'DESC', categoryId = null) {
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT p.*, c.name as category_name, c.unique_id as category_unique_id 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
    `;
    let countQuery = 'SELECT COUNT(*) FROM products p';
    
    const params = [];
    const whereConditions = [];
    
    if (search) {
      whereConditions.push('(p.name ILIKE $' + (params.length + 1) + ' OR c.name ILIKE $' + (params.length + 1) + ')');
      params.push(`%${search}%`);
    }
    
    if (categoryId) {
      whereConditions.push('p.category_id = $' + (params.length + 1));
      params.push(categoryId);
    }
    
    if (whereConditions.length > 0) {
      query += ' WHERE ' + whereConditions.join(' AND ');
      countQuery += ' WHERE ' + whereConditions.join(' AND ');
    }
    
    // Validate sort column
    const validSortColumns = ['name', 'price', 'created_at', 'updated_at'];
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const sortDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    
    query += ` ORDER BY p.${sortColumn} ${sortDirection}`;
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    
    const [productsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, params.slice(0, -2))
    ]);
    
    return {
      products: productsResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    };
  }

  static async update(id, productData) {
    const { name, image, price, category_id } = productData;
    const query = `
      UPDATE products 
      SET name = $1, image = $2, price = $3, category_id = $4, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $5 
      RETURNING id, name, image, price, unique_id, category_id, updated_at
    `;
    
    try {
      const result = await pool.query(query, [name, image, price, category_id, id]);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23503') {
        throw new Error('Invalid category ID');
      }
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM products WHERE id = $1 RETURNING id, name, unique_id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async getByCategory(categoryId, page = 1, limit = 10) {
    return await this.getAll(page, limit, '', 'created_at', 'DESC', categoryId);
  }

  static async bulkCreate(products) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const createdProducts = [];
      
      for (const productData of products) {
        const { name, image, price, category_id } = productData;
        
        // Generate unique ID
        const uniqueIdResult = await client.query('SELECT generate_unique_id($1) as unique_id', ['PROD']);
        const uniqueId = uniqueIdResult.rows[0].unique_id;
        
        const query = `
          INSERT INTO products (name, image, price, unique_id, category_id) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING id, name, image, price, unique_id, category_id, created_at
        `;
        
        const result = await client.query(query, [name, image, price, uniqueId, category_id]);
        createdProducts.push(result.rows[0]);
      }
      
      await client.query('COMMIT');
      return createdProducts;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getAllForExport(categoryId = null) {
    let query = `
      SELECT p.unique_id, p.name, p.price, c.name as category_name, p.image, p.created_at 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
    `;
    
    const params = [];
    
    if (categoryId) {
      query += ' WHERE p.category_id = $1';
      params.push(categoryId);
    }
    
    query += ' ORDER BY p.created_at DESC';
    
    const result = await pool.query(query, params);
    return result.rows;
  }
}

module.exports = Product;
