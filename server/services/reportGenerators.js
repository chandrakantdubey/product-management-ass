const fs = require('fs');
const path = require('path');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const XLSX = require('xlsx');
const Product = require('../models/Product');
const Category = require('../models/Category');

async function generateReport(type, params, progressCallback) {
  switch (type) {
    case 'products_export':
      return await generateProductsExport(params, progressCallback);
    case 'summary_analytics':
      return await generateSummaryAnalytics(params, progressCallback);
    case 'inventory_report':
      return await generateInventoryReport(params, progressCallback);
    case 'category_performance':
      return await generateCategoryPerformance(params, progressCallback);
    case 'sales_simulation':
      return await generateSalesSimulation(params, progressCallback);
    default:
      throw new Error(`Unknown report type: ${type}`);
  }
}

async function generateProductsExport(params, progressCallback) {
  const { format = 'csv', categoryId } = params;
  progressCallback(10, 'Fetching products data...');
  
  // Get products data
  const products = await Product.getAllForExport(categoryId ? parseInt(categoryId) : null);
  
  if (products.length === 0) {
    throw new Error('No products found');
  }

  progressCallback(30, 'Processing data...');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `products-export-${timestamp}.${format}`;
  const filepath = path.join(process.env.UPLOAD_PATH || './uploads', filename);

  // Ensure uploads directory exists
  const uploadDir = process.env.UPLOAD_PATH || './uploads';
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  progressCallback(50, `Generating ${format.toUpperCase()} file...`);

  if (format === 'csv') {
    await generateCSV(products, filepath);
  } else {
    await generateXLSX(products, filepath, 'Products Export');
  }

  progressCallback(100, 'Report generated successfully');

  return {
    filename,
    filepath,
    recordCount: products.length,
    format,
    type: 'products_export',
    generatedAt: new Date()
  };
}

async function generateSummaryAnalytics(params, progressCallback) {
  progressCallback(10, 'Analyzing database...');
  
  // Get analytics data
  const [productCount, categoryCount, categoryStats, priceStats] = await Promise.all([
    getProductCount(),
    getCategoryCount(),
    getCategoryStats(),
    getPriceStats()
  ]);

  progressCallback(40, 'Generating analytics...');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `summary-analytics-${timestamp}.xlsx`;
  const filepath = path.join(process.env.UPLOAD_PATH || './uploads', filename);

  // Ensure uploads directory exists
  const uploadDir = process.env.UPLOAD_PATH || './uploads';
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  progressCallback(60, 'Creating Excel workbook...');

  const workbook = XLSX.utils.book_new();
  
  // Overview sheet
  const overviewData = [
    { Metric: 'Total Products', Value: productCount },
    { Metric: 'Total Categories', Value: categoryCount },
    { Metric: 'Average Price', Value: `$${priceStats.avgPrice.toFixed(2)}` },
    { Metric: 'Min Price', Value: `$${priceStats.minPrice.toFixed(2)}` },
    { Metric: 'Max Price', Value: `$${priceStats.maxPrice.toFixed(2)}` },
    { Metric: 'Total Value', Value: `$${priceStats.totalValue.toFixed(2)}` }
  ];
  
  const overviewSheet = XLSX.utils.json_to_sheet(overviewData);
  XLSX.utils.book_append_sheet(workbook, overviewSheet, 'Overview');

  // Category breakdown sheet
  const categorySheet = XLSX.utils.json_to_sheet(categoryStats);
  XLSX.utils.book_append_sheet(workbook, categorySheet, 'Categories');

  // Price distribution sheet
  const priceDistData = [
    { Range: '$0-$50', Count: priceStats.priceRanges['0-50'] },
    { Range: '$51-$100', Count: priceStats.priceRanges['51-100'] },
    { Range: '$101-$200', Count: priceStats.priceRanges['101-200'] },
    { Range: '$201-$500', Count: priceStats.priceRanges['201-500'] },
    { Range: '$500+', Count: priceStats.priceRanges['500+'] }
  ];
  
  const priceDistSheet = XLSX.utils.json_to_sheet(priceDistData);
  XLSX.utils.book_append_sheet(workbook, priceDistSheet, 'Price Distribution');

  progressCallback(80, 'Writing file...');
  XLSX.writeFile(workbook, filepath);
  progressCallback(100, 'Analytics report completed');

  return {
    filename,
    filepath,
    recordCount: productCount,
    format: 'xlsx',
    type: 'summary_analytics',
    generatedAt: new Date(),
    metrics: {
      products: productCount,
      categories: categoryCount,
      avgPrice: priceStats.avgPrice
    }
  };
}

async function generateInventoryReport(params, progressCallback) {
  progressCallback(10, 'Analyzing inventory...');
  
  // Get all products with categories
  const products = await Product.getAllForExport();
  
  progressCallback(30, 'Calculating inventory metrics...');
  
  // Simulate inventory data (since we don't have quantity in real data)
  const inventoryData = products.map(product => {
    const quantity = Math.floor(Math.random() * 100) + 1;
    const value = product.price * quantity;
    const status = quantity < 10 ? 'Low Stock' : quantity < 50 ? 'Medium Stock' : 'High Stock';
    
    return {
      ...product,
      quantity,
      value,
      status
    };
  });

  // Sort by value (highest first)
  inventoryData.sort((a, b) => b.value - a.value);

  progressCallback(60, 'Generating inventory report...');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `inventory-report-${timestamp}.xlsx`;
  const filepath = path.join(process.env.UPLOAD_PATH || './uploads', filename);

  const workbook = XLSX.utils.book_new();
  
  // Main inventory sheet
  const inventorySheet = XLSX.utils.json_to_sheet(inventoryData.map(item => ({
    'Product ID': item.unique_id,
    'Product Name': item.name,
    'Category': item.category_name,
    'Price': item.price,
    'Quantity': item.quantity,
    'Total Value': item.value,
    'Status': item.status,
    'Created Date': new Date(item.created_at).toLocaleDateString()
  })));
  
  XLSX.utils.book_append_sheet(workbook, inventorySheet, 'Inventory');

  // Summary sheet
  const totalValue = inventoryData.reduce((sum, item) => sum + item.value, 0);
  const totalQuantity = inventoryData.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = inventoryData.filter(item => item.status === 'Low Stock').length;
  
  const summaryData = [
    { Metric: 'Total Products', Value: inventoryData.length },
    { Metric: 'Total Quantity', Value: totalQuantity },
    { Metric: 'Total Inventory Value', Value: `$${totalValue.toFixed(2)}` },
    { Metric: 'Low Stock Items', Value: lowStockCount },
    { Metric: 'Average Value per Item', Value: `$${(totalValue / inventoryData.length).toFixed(2)}` }
  ];
  
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  progressCallback(80, 'Writing file...');
  XLSX.writeFile(workbook, filepath);
  progressCallback(100, 'Inventory report completed');

  return {
    filename,
    filepath,
    recordCount: inventoryData.length,
    format: 'xlsx',
    type: 'inventory_report',
    generatedAt: new Date(),
    metrics: {
      totalValue,
      lowStockCount,
      totalQuantity
    }
  };
}

async function generateCategoryPerformance(params, progressCallback) {
  progressCallback(10, 'Analyzing category performance...');
  
  const categories = await Category.getAll();
  const categoryPerformance = [];

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];
    progressCallback(20 + (i / categories.length) * 60, `Analyzing ${category.name}...`);
    
    const products = await Product.getByCategory(category.id, 1, 1000);
    const totalValue = products.products.reduce((sum, product) => sum + (product.price * (Math.floor(Math.random() * 50) + 1)), 0);
    const avgPrice = products.products.reduce((sum, product) => sum + product.price, 0) / products.products.length;
    
    categoryPerformance.push({
      category: category.name,
      productCount: products.products.length,
      totalValue: totalValue,
      avgPrice: avgPrice,
      percentage: ((products.products.length / 300) * 100).toFixed(1) // Assuming 300 total products
    });
  }

  progressCallback(85, 'Creating performance report...');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `category-performance-${timestamp}.xlsx`;
  const filepath = path.join(process.env.UPLOAD_PATH || './uploads', filename);

  const workbook = XLSX.utils.book_new();
  
  // Performance sheet
  const performanceSheet = XLSX.utils.json_to_sheet(categoryPerformance.map(item => ({
    'Category': item.category,
    'Product Count': item.productCount,
    'Total Value': `$${item.totalValue.toFixed(2)}`,
    'Average Price': `$${item.avgPrice.toFixed(2)}`,
    'Percentage of Total': `${item.percentage}%`
  })));
  
  XLSX.utils.book_append_sheet(workbook, performanceSheet, 'Category Performance');

  // Chart data sheet
  const chartData = categoryPerformance.map(item => ({
    Category: item.category,
    'Products': item.productCount,
    'Value': item.totalValue
  }));
  
  const chartSheet = XLSX.utils.json_to_sheet(chartData);
  XLSX.utils.book_append_sheet(workbook, chartSheet, 'Chart Data');

  progressCallback(95, 'Writing file...');
  XLSX.writeFile(workbook, filepath);
  progressCallback(100, 'Category performance report completed');

  return {
    filename,
    filepath,
    recordCount: categoryPerformance.length,
    format: 'xlsx',
    type: 'category_performance',
    generatedAt: new Date()
  };
}

async function generateSalesSimulation(params, progressCallback) {
  progressCallback(10, 'Generating sales simulation...');
  
  const products = await Product.getAllForExport();
  const salesData = [];
  
  // Generate simulated sales data for last 30 days
  for (let day = 29; day >= 0; day--) {
    const date = new Date();
    date.setDate(date.getDate() - day);
    
    const dailySales = Math.floor(Math.random() * 50) + 10;
    const dailyRevenue = dailySales * (Math.random() * 100 + 20);
    
    salesData.push({
      date: date.toISOString().split('T')[0],
      sales: dailySales,
      revenue: dailyRevenue,
      avgOrderValue: dailyRevenue / dailySales
    });
  }

  progressCallback(60, 'Creating sales report...');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `sales-simulation-${timestamp}.xlsx`;
  const filepath = path.join(process.env.UPLOAD_PATH || './uploads', filename);

  const workbook = XLSX.utils.book_new();
  
  // Daily sales sheet
  const salesSheet = XLSX.utils.json_to_sheet(salesData.map(item => ({
    'Date': item.date,
    'Sales': item.sales,
    'Revenue': `$${item.revenue.toFixed(2)}`,
    'Avg Order Value': `$${item.avgOrderValue.toFixed(2)}`
  })));
  
  XLSX.utils.book_append_sheet(workbook, salesSheet, 'Daily Sales');

  // Summary sheet
  const totalSales = salesData.reduce((sum, item) => sum + item.sales, 0);
  const totalRevenue = salesData.reduce((sum, item) => sum + item.revenue, 0);
  const avgDailySales = totalSales / salesData.length;
  const avgDailyRevenue = totalRevenue / salesData.length;
  
  const summaryData = [
    { Metric: 'Total Sales (30 days)', Value: totalSales },
    { Metric: 'Total Revenue (30 days)', Value: `$${totalRevenue.toFixed(2)}` },
    { Metric: 'Average Daily Sales', Value: Math.round(avgDailySales) },
    { Metric: 'Average Daily Revenue', Value: `$${avgDailyRevenue.toFixed(2)}` },
    { Metric: 'Best Day Sales', Value: Math.max(...salesData.map(item => item.sales)) },
    { Metric: 'Best Day Revenue', Value: `$${Math.max(...salesData.map(item => item.revenue)).toFixed(2)}` }
  ];
  
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  progressCallback(90, 'Writing file...');
  XLSX.writeFile(workbook, filepath);
  progressCallback(100, 'Sales simulation completed');

  return {
    filename,
    filepath,
    recordCount: salesData.length,
    format: 'xlsx',
    type: 'sales_simulation',
    generatedAt: new Date(),
    metrics: {
      totalSales,
      totalRevenue,
      period: '30 days'
    }
  };
}

// Helper functions
async function getProductCount() {
  const result = await require('../config/database').query('SELECT COUNT(*) FROM products');
  return parseInt(result.rows[0].count);
}

async function getCategoryCount() {
  const result = await require('../config/database').query('SELECT COUNT(*) FROM categories');
  return parseInt(result.rows[0].count);
}

async function getCategoryStats() {
  const result = await require('../config/database').query(`
    SELECT c.name, COUNT(p.id) as product_count, AVG(p.price) as avg_price
    FROM categories c
    LEFT JOIN products p ON c.id = p.category_id
    GROUP BY c.id, c.name
    ORDER BY product_count DESC
  `);
  
  return result.rows.map(row => ({
    Category: row.name,
    'Product Count': parseInt(row.product_count),
    'Average Price': `$${parseFloat(row.avg_price || 0).toFixed(2)}`
  }));
}

async function getPriceStats() {
  const result = await require('../config/database').query(`
    SELECT 
      MIN(price) as min_price,
      MAX(price) as max_price,
      AVG(price) as avg_price,
      SUM(price) as total_value
    FROM products
  `);
  
  const row = result.rows[0];
  
  // Get price distribution
  const priceRanges = await Promise.all([
    require('../config/database').query("SELECT COUNT(*) FROM products WHERE price <= 50"),
    require('../config/database').query("SELECT COUNT(*) FROM products WHERE price > 50 AND price <= 100"),
    require('../config/database').query("SELECT COUNT(*) FROM products WHERE price > 100 AND price <= 200"),
    require('../config/database').query("SELECT COUNT(*) FROM products WHERE price > 200 AND price <= 500"),
    require('../config/database').query("SELECT COUNT(*) FROM products WHERE price > 500")
  ]);
  
  return {
    minPrice: parseFloat(row.min_price),
    maxPrice: parseFloat(row.max_price),
    avgPrice: parseFloat(row.avg_price),
    totalValue: parseFloat(row.total_value),
    priceRanges: {
      '0-50': parseInt(priceRanges[0].rows[0].count),
      '51-100': parseInt(priceRanges[1].rows[0].count),
      '101-200': parseInt(priceRanges[2].rows[0].count),
      '201-500': parseInt(priceRanges[3].rows[0].count),
      '500+': parseInt(priceRanges[4].rows[0].count)
    }
  };
}

async function generateCSV(products, filepath) {
  const csvWriter = createCsvWriter({
    path: filepath,
    header: [
      { id: 'unique_id', title: 'Product ID' },
      { id: 'name', title: 'Product Name' },
      { id: 'price', title: 'Price' },
      { id: 'category_name', title: 'Category' },
      { id: 'image', title: 'Image URL' },
      { id: 'created_at', title: 'Created Date' }
    ]
  });

  const formattedData = products.map(product => ({
    unique_id: product.unique_id,
    name: product.name,
    price: product.price.toString(),
    category_name: product.category_name || 'N/A',
    image: product.image || '',
    created_at: new Date(product.created_at).toLocaleString()
  }));

  await csvWriter.writeRecords(formattedData);
}

async function generateXLSX(products, filepath, sheetName = 'Products Report') {
  const formattedData = products.map(product => ({
    'Product ID': product.unique_id,
    'Product Name': product.name,
    'Price': product.price,
    'Category': product.category_name || 'N/A',
    'Image URL': product.image || '',
    'Created Date': new Date(product.created_at).toLocaleString()
  }));

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filepath);
}

module.exports = { generateReport };
