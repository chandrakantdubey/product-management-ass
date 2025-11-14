const { validationResult } = require('express-validator');
const Category = require('../models/Category');

const createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name } = req.body;
    
    const category = await Category.create({ name });
    
    res.status(201).json({
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    
    const result = await Category.getAll(page, limit, search);
    res.json(result);
  } catch (error) {
    console.error('Get all categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Public endpoint for website - returns array directly
const getAllCategoriesPublic = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const search = req.query.search || '';
    
    const result = await Category.getAll(page, limit, search);
    // Return categories array directly for public API
    res.json(result.categories);
  } catch (error) {
    console.error('Get all categories public error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const productCount = await Category.getProductCount(id);
    
    res.json({
      category,
      productCount
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { name } = req.body;
    
    const existingCategory = await Category.findById(id);
    if (!existingCategory) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const updatedCategory = await Category.update(id, { name });

    res.json({
      message: 'Category updated successfully',
      category: updatedCategory
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingCategory = await Category.findById(id);
    if (!existingCategory) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const deletedCategory = await Category.delete(id);

    res.json({
      message: 'Category deleted successfully',
      category: deletedCategory
    });
  } catch (error) {
    console.error('Delete category error:', error);
    
    // Handle specific error cases
    if (error.message.includes('Cannot delete category with')) {
      return res.status(400).json({ 
        message: error.message,
        type: 'BUSINESS_ERROR'
      });
    }
    
    // Handle foreign key constraint errors
    if (error.code === '23503') {
      return res.status(400).json({ 
        message: 'Cannot delete category. It is being used by products.',
        type: 'FOREIGN_KEY_ERROR'
      });
    }
    
    // Generic server error
    res.status(500).json({ 
      message: 'Server error occurred while deleting category',
      type: 'SERVER_ERROR'
    });
  }
};

const getCategoriesForSelect = async (req, res) => {
  try {
    const categories = await Category.getAllWithoutPagination();
    res.json(categories);
  } catch (error) {
    console.error('Get categories for select error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Public endpoint for select dropdown
const getCategoriesForSelectPublic = async (req, res) => {
  try {
    const categories = await Category.getAllWithoutPagination();
    res.json(categories);
  } catch (error) {
    console.error('Get categories for select public error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getAllCategoriesPublic,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoriesForSelect,
  getCategoriesForSelectPublic
};
