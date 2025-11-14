const express = require('express');
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const createCategoryValidation = [
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Category name must be between 1 and 255 characters')
];

const updateCategoryValidation = [
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Category name must be between 1 and 255 characters')
];

// Public routes (no authentication required)
router.get('/public', categoryController.getAllCategoriesPublic);
router.get('/public/select', categoryController.getCategoriesForSelectPublic);
router.get('/public/:id', categoryController.getCategoryById);

// All other category routes require authentication
router.use(auth);

// CRUD routes
router.post('/', createCategoryValidation, categoryController.createCategory);
router.get('/', categoryController.getAllCategories);
router.get('/select', categoryController.getCategoriesForSelect);
router.get('/:id', categoryController.getCategoryById);
router.put('/:id', updateCategoryValidation, categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;
