const XLSX = require('xlsx');
const path = require('path');
const { generateSampleData } = require('./generate-csv');

// Generate Excel file
async function generateExcel(filename = 'products-10k.xlsx', count = 10000) {
  try {
    console.log(`Generating Excel with ${count} products...`);
    
    // Generate sample data
    const data = generateSampleData(count);
    
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Convert data to worksheet
    const worksheet = XLSX.utils.json_to_sheet(data, {
      header: [
        'id',
        'name', 
        'category',
        'price',
        'quantity',
        'sku',
        'image',
        'description',
        'created_at'
      ]
    });
    
    // Set column widths
    const colWidths = [
      { wch: 8 },   // ID
      { wch: 30 },  // Product Name
      { wch: 20 },  // Category
      { wch: 10 },  // Price
      { wch: 10 },  // Quantity
      { wch: 12 },  // SKU
      { wch: 50 },  // Image URL
      { wch: 40 },  // Description
      { wch: 12 }   // Created Date
    ];
    worksheet['!cols'] = colWidths;
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
    
    // Create summary sheet
    createSummarySheet(workbook, data);
    
    // Write file
    const outputPath = path.join(__dirname, '..', '..', 'generated-files', filename);
    XLSX.writeFile(workbook, outputPath);
    
    console.log(`✅ Excel file generated successfully: ${filename}`);
    console.log(`📁 Location: generated-files/${filename}`);
    console.log(`📊 Records: ${count}`);
    console.log(`📋 Sheets: Products, Summary`);
    
  } catch (error) {
    console.error('❌ Error generating Excel:', error);
    throw error;
  }
}

// Create summary sheet with statistics
function createSummarySheet(workbook, data) {
  // Calculate statistics
  const categories = {};
  const priceRanges = {
    '0-50': 0,
    '51-100': 0,
    '101-200': 0,
    '201-500': 0,
    '500+': 0
  };
  
  let totalValue = 0;
  let totalQuantity = 0;
  
  data.forEach(item => {
    // Category statistics
    if (!categories[item.category]) {
      categories[item.category] = { count: 0, totalValue: 0 };
    }
    categories[item.category].count++;
    categories[item.category].totalValue += item.price * item.quantity;
    
    // Price range statistics
    if (item.price <= 50) priceRanges['0-50']++;
    else if (item.price <= 100) priceRanges['51-100']++;
    else if (item.price <= 200) priceRanges['101-200']++;
    else if (item.price <= 500) priceRanges['201-500']++;
    else priceRanges['500+']++;
    
    // Totals
    totalValue += item.price * item.quantity;
    totalQuantity += item.quantity;
  });
  
  // Create summary data
  const summaryData = [
    { Metric: 'Total Products', Value: data.length },
    { Metric: 'Total Quantity', Value: totalQuantity },
    { Metric: 'Total Inventory Value', Value: `$${totalValue.toFixed(2)}` },
    { Metric: 'Average Price', Value: `$${(data.reduce((sum, item) => sum + item.price, 0) / data.length).toFixed(2)}` },
    { Metric: 'Average Quantity', Value: Math.round(totalQuantity / data.length) },
    null,
    { Metric: 'Categories', Value: 'Count' },
    ...Object.entries(categories).map(([category, stats]) => ({
      Metric: category,
      Value: stats.count
    })),
    null,
    { Metric: 'Price Ranges', Value: 'Count' },
    ...Object.entries(priceRanges).map(([range, count]) => ({
      Metric: `$${range}`,
      Value: count
    }))
  ];
  
  // Create summary worksheet
  const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData.filter(row => row !== null));
  
  // Set column widths for summary
  summaryWorksheet['!cols'] = [
    { wch: 20 }, // Metric
    { wch: 15 }  // Value
  ];
  
  // Add summary sheet to workbook
  XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');
}

// Create output directory if it doesn't exist
const fs = require('fs');
const outputDir = path.join(__dirname, '..', '..', 'generated-files');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Command line interface
const args = process.argv.slice(2);
const count = parseInt(args[0]) || 10000;
const filename = args[1] || `products-${count}.xlsx`;

if (require.main === module) {
  generateExcel(filename, count)
    .then(() => {
      console.log('Excel generation completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Excel generation failed:', error);
      process.exit(1);
    });
}

module.exports = { generateExcel, createSummarySheet };
