const pool = require('../config/database');

class Category {
  static async create(categoryData) {
    const { name } = categoryData;
    
    // Generate unique ID
    const uniqueIdQuery = 'SELECT generate_unique_id($1) as unique_id';
    const uniqueIdResult = await pool.query(uniqueIdQuery, ['CAT']);
    const uniqueId = uniqueIdResult.rows[0].unique_id;
    
    const query = `
      INSERT INTO categories (name, unique_id) 
      VALUES ($1, $2) 
      RETURNING id, name, unique_id, created_at
    `;
    
    try {
      const result = await pool.query(query, [name, uniqueId]);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('Category name already exists');
      }
      throw error;
    }
  }

  static async findById(id) {
    const query = 'SELECT * FROM categories WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByUniqueId(uniqueId) {
    const query = 'SELECT * FROM categories WHERE unique_id = $1';
    const result = await pool.query(query, [uniqueId]);
    return result.rows[0];
  }

  static async findByName(name) {
    const query = 'SELECT * FROM categories WHERE name = $1';
    const result = await pool.query(query, [name]);
    return result.rows[0];
  }

  static async getAll(page = 1, limit = 10, search = '') {
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT id, name, unique_id, created_at, updated_at 
      FROM categories 
    `;
    let countQuery = 'SELECT COUNT(*) FROM categories';
    
    const params = [];
    
    if (search) {
      query += ' WHERE name ILIKE $1';
      countQuery += ' WHERE name ILIKE $1';
      params.push(`%${search}%`);
    }
    
    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);
    
    const [categoriesResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, search ? [`%${search}%`] : [])
    ]);
    
    return {
      categories: categoriesResult.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    };
  }

  static async update(id, categoryData) {
    const { name } = categoryData;
    const query = `
      UPDATE categories 
      SET name = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2 
      RETURNING id, name, unique_id, updated_at
    `;
    
    try {
      const result = await pool.query(query, [name, id]);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('Category name already exists');
      }
      throw error;
    }
  }

  static async delete(id) {
    // Check if category has products
    const productsQuery = 'SELECT COUNT(*) FROM products WHERE category_id = $1';
    const productsResult = await pool.query(productsQuery, [id]);
    const productCount = parseInt(productsResult.rows[0].count);
    
    if (productCount > 0) {
      throw new Error(`Cannot delete category with ${productCount} products. Please delete or reassign the products first.`);
    }
    
    const query = 'DELETE FROM categories WHERE id = $1 RETURNING id, name, unique_id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async getProductCount(categoryId) {
    const query = 'SELECT COUNT(*) FROM products WHERE category_id = $1';
    const result = await pool.query(query, [categoryId]);
    return parseInt(result.rows[0].count);
  }

  static async getAllWithoutPagination() {
    const query = 'SELECT id, name, unique_id FROM categories ORDER BY name';
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = Category;
