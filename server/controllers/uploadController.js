const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const Product = require('../models/Product');
const Category = require('../models/Category');

const uploadProducts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    
    if (!['.csv', '.xlsx', '.xls'].includes(fileExtension)) {
      return res.status(400).json({ 
        message: 'Invalid file format. Please upload CSV or Excel files' 
      });
    }

    let data;
    
    // Parse file based on extension
    if (fileExtension === '.csv') {
      data = await parseCSVFile(req.file.path);
    } else {
      data = await parseExcelFile(req.file.path);
    }

    // Process the parsed data
    const result = await processImportData(data);
    
    // Clean up uploaded file
    try {
      fs.unlinkSync(req.file.path);
    } catch (error) {
      console.error('Error deleting uploaded file:', error);
    }

    const response = {
      message: 'Bulk upload completed',
      processed: result.processed,
      successful: result.successful,
      failed: result.errors.length,
      products: result.products,
      errors: result.errors
    };

    if (result.errors.length > 0) {
      return res.status(207).json(response); // 207 Multi-Status
    } else {
      return res.status(201).json(response);
    }

  } catch (error) {
    console.error('Bulk upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Error deleting uploaded file:', err);
      }
    }
    
    res.status(500).json({ message: 'Server error during bulk upload', error: error.message });
  }
};

async function parseCSVFile(filePath) {
  return new Promise((resolve, reject) => {
    const data = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => data.push(row))
      .on('end', () => resolve(data))
      .on('error', reject);
  });
}

async function parseExcelFile(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0]; // Use first sheet
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    return data;
  } catch (error) {
    throw new Error('Error parsing Excel file: ' + error.message);
  }
}

async function processImportData(data) {
  const results = [];
  const errors = [];
  let processedCount = 0;
  let successCount = 0;

  // Get all categories for mapping
  const categories = await Category.getAllWithoutPagination();
  const categoryMap = {};
  categories.forEach(cat => {
    categoryMap[cat.name.toLowerCase()] = cat.id;
  });

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    processedCount++;
    
    try {
      // Normalize field names (handle different column headers)
      const normalizedData = normalizeImportData(row);
      
      // Validate required fields
      if (!normalizedData.name || !normalizedData.price || !normalizedData.category) {
        errors.push({
          row: processedCount,
          data: row,
          error: 'Missing required fields: name, price, or category'
        });
        continue;
      }

      // Map category name to ID
      const categoryId = categoryMap[normalizedData.category.toLowerCase().trim()];
      if (!categoryId) {
        errors.push({
          row: processedCount,
          data: row,
          error: `Category '${normalizedData.category}' not found`
        });
        continue;
      }

      // Validate price
      const price = parseFloat(normalizedData.price);
      if (isNaN(price) || price < 0) {
        errors.push({
          row: processedCount,
          data: row,
          error: 'Invalid price value'
        });
        continue;
      }

      // Create product
      const productData = {
        name: normalizedData.name.trim(),
        price: price,
        category_id: categoryId,
        image: normalizedData.image || null
      };

      const product = await Product.create(productData);
      results.push(product);
      successCount++;

    } catch (error) {
      errors.push({
        row: processedCount,
        data: row,
        error: error.message
      });
    }
  }

  return {
    processed: processedCount,
    successful: successCount,
    products: results,
    errors: errors
  };
}

function normalizeImportData(data) {
  // Handle different possible column names
  const normalized = {};
  
  // Product name variations
  normalized.name = data.name || data.product_name || data.Product || data['Product Name'] || data['Name'];
  
  // Price variations
  normalized.price = data.price || data.Price || data.cost || data.Cost || data['Price'];
  
  // Category variations
  normalized.category = data.category || data.Category || data['Category'] || data['Category Name'];
  
  // Image variations
  normalized.image = data.image || data.Image || data.image_url || data['Image URL'] || data['Image'];
  
  return normalized;
}

const uploadProductsProgressive = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Start processing in background
    processBulkUpload(req.file.path)
      .then(result => {
        // Here you could implement WebSocket or polling mechanism
        // to notify client when processing is complete
        console.log('Bulk upload completed:', result);
      })
      .catch(error => {
        console.error('Background bulk upload error:', error);
      });

    // Immediately return response with job ID
    const jobId = Date.now().toString();
    
    res.json({
      message: 'Bulk upload started',
      jobId: jobId,
      status: 'processing',
      note: 'Processing is happening in background. Check logs for completion status.'
    });

  } catch (error) {
    console.error('Initiate bulk upload error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

async function processBulkUpload(filePath) {
  const results = [];
  const errors = [];
  let processedCount = 0;
  let successCount = 0;

  try {
    // Get all categories for mapping
    const categories = await Category.getAllWithoutPagination();
    const categoryMap = {};
    categories.forEach(cat => {
      categoryMap[cat.name.toLowerCase()] = cat.id;
    });

    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', async (data) => {
          processedCount++;
          
          try {
            // Validate and process data (same logic as above)
            if (!data.name || !data.price || !data.category) {
              errors.push({
                row: processedCount,
                data: data,
                error: 'Missing required fields: name, price, or category'
              });
              return;
            }

            const categoryId = categoryMap[data.category.toLowerCase().trim()];
            if (!categoryId) {
              errors.push({
                row: processedCount,
                data: data,
                error: `Category '${data.category}' not found`
              });
              return;
            }

            const price = parseFloat(data.price);
            if (isNaN(price) || price < 0) {
              errors.push({
                row: processedCount,
                data: data,
                error: 'Invalid price value'
              });
              return;
            }

            const productData = {
              name: data.name.trim(),
              price: price,
              category_id: categoryId,
              image: data.image || null
            };

            const product = await Product.create(productData);
            results.push(product);
            successCount++;

          } catch (error) {
            errors.push({
              row: processedCount,
              data: data,
              error: error.message
            });
          }
        })
        .on('end', () => {
          // Clean up
          try {
            fs.unlinkSync(filePath);
          } catch (error) {
            console.error('Error deleting uploaded file:', error);
          }

          resolve({
            processed: processedCount,
            successful: successCount,
            failed: errors.length,
            products: results,
            errors: errors
          });
        })
        .on('error', reject);
    });

  } catch (error) {
    // Clean up file on error
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Error deleting uploaded file:', err);
    }
    throw error;
  }
}

const getUploadTemplate = async (req, res) => {
  try {
    const { format } = req.query;
    const templateFormat = format?.toLowerCase() || 'json';
    
    if (templateFormat === 'csv') {
      // Generate CSV template
      const templateData = [
        ['name', 'price', 'category', 'image'],
        ['Sample Product 1', '29.99', 'Electronics', 'https://example.com/image1.jpg'],
        ['Sample Product 2', '19.99', 'Clothing', 'https://example.com/image2.jpg']
      ];
      
      const csvContent = templateData.map(row => row.join(',')).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="products-template.csv"');
      res.send(csvContent);
      
    } else if (templateFormat === 'excel') {
      // Generate Excel template
      const templateData = [
        { name: 'Sample Product 1', price: 29.99, category: 'Electronics', image: 'https://example.com/image1.jpg' },
        { name: 'Sample Product 2', price: 19.99, category: 'Clothing', image: 'https://example.com/image2.jpg' }
      ];
      
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(templateData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Products Template');
      
      // Set column widths
      worksheet['!cols'] = [
        { width: 30 }, // name
        { width: 15 }, // price
        { width: 20 }, // category
        { width: 50 }  // image
      ];
      
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="products-template.xlsx"');
      res.send(excelBuffer);
      
    } else {
      // Return JSON template (default)
      const template = [
        {
          name: 'Sample Product 1',
          price: '29.99',
          category: 'Electronics',
          image: 'https://example.com/image1.jpg'
        },
        {
          name: 'Sample Product 2',
          price: '19.99',
          category: 'Clothing',
          image: 'https://example.com/image2.jpg'
        }
      ];

      res.json({
        message: 'Template for bulk product upload',
        template: template,
        instructions: {
          required_fields: ['name', 'price', 'category'],
          optional_fields: ['image'],
          supported_formats: ['CSV', 'Excel (.xlsx, .xls)'],
          column_variations: {
            name: ['name', 'product_name', 'Product', 'Product Name', 'Name'],
            price: ['price', 'Price', 'cost', 'Cost'],
            category: ['category', 'Category', 'Category Name'],
            image: ['image', 'Image', 'image_url', 'Image URL']
          },
          notes: [
            'Category must match an existing category name',
            'Price must be a positive number',
            'Image should be a valid URL if provided',
            'Column names are flexible - multiple variations are supported'
          ]
        }
      });
    }
    
  } catch (error) {
    console.error('Template generation error:', error);
    res.status(500).json({ message: 'Error generating template', error: error.message });
  }
};

module.exports = {
  uploadProducts,
  uploadProductsProgressive,
  getUploadTemplate
};
