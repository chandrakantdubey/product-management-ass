const express = require('express');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const createProductValidation = [
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Product name must be between 1 and 255 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category_id').isInt({ min: 1 }).withMessage('Category ID must be a positive integer'),
  body('image').optional().isURL().withMessage('Image must be a valid URL')
];

const updateProductValidation = [
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Product name must be between 1 and 255 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category_id').isInt({ min: 1 }).withMessage('Category ID must be a positive integer'),
  body('image').optional().isURL().withMessage('Image must be a valid URL')
];

// Public routes (no authentication required)
router.get('/public', productController.getAllProductsPublic);
router.get('/public/category/:categoryId', productController.getProductsByCategory);
router.get('/public/:id', productController.getProductById);

// All other product routes require authentication
router.use(auth);

// CRUD routes
router.post('/', createProductValidation, productController.createProduct);
router.get('/', productController.getAllProducts);
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/:id', productController.getProductById);
router.put('/:id', updateProductValidation, productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;
