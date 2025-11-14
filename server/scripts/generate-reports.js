const { generateCSV } = require('./generate-csv');
const { generateExcel } = require('./generate-excel');

// Generate both CSV and Excel files
async function generateBothFormats(count = 10000, baseFilename = 'products-10k') {
  try {
    console.log('🚀 Starting report generation...');
    console.log(`📊 Generating ${count} sample products`);
    
    // Generate CSV
    console.log('\n📄 Generating CSV file...');
    await generateCSV(`${baseFilename}.csv`, count);
    
    // Generate Excel
    console.log('\n📊 Generating Excel file...');
    await generateExcel(`${baseFilename}.xlsx`, count);
    
    console.log('\n✅ All files generated successfully!');
    console.log('\n📁 Generated files:');
    console.log(`   - generated-files/${baseFilename}.csv`);
    console.log(`   - generated-files/${baseFilename}.xlsx`);
    
  } catch (error) {
    console.error('❌ Error generating reports:', error);
    throw error;
  }
}

// Interactive menu for command line usage
function showMenu() {
  console.log('\n📋 Report Generation Menu');
  console.log('========================');
  console.log('1. Generate CSV only');
  console.log('2. Generate Excel only');
  console.log('3. Generate both CSV and Excel');
  console.log('4. Exit');
  console.log('\nUsage examples:');
  console.log('  node generate-reports.js 5000 products-5k    # Generate 5000 items with custom filename');
  console.log('  node generate-reports.js csv 10000           # Generate CSV only with 10k items');
  console.log('  node generate-reports.js excel 5000          # Generate Excel only with 5k items');
  console.log('  node generate-reports.js both 25000          # Generate both with 25k items');
}

// Command line interface
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === 'help' || args[0] === '--help' || args[0] === '-h') {
    showMenu();
    return;
  }
  
  const firstArg = args[0].toLowerCase();
  
  try {
    if (firstArg === 'csv') {
      const count = parseInt(args[1]) || 10000;
      const filename = args[2] || `products-${count}.csv`;
      await generateCSV(filename, count);
    } else if (firstArg === 'excel') {
      const count = parseInt(args[1]) || 10000;
      const filename = args[2] || `products-${count}.xlsx`;
      await generateExcel(filename, count);
    } else if (firstArg === 'both') {
      const count = parseInt(args[1]) || 10000;
      const baseFilename = args[2] || `products-${count}`;
      await generateBothFormats(count, baseFilename);
    } else {
      // Default behavior: treat as count and optional filename
      const count = parseInt(firstArg) || 10000;
      const baseFilename = args[1] || `products-${count}`;
      await generateBothFormats(count, baseFilename);
    }
    
    console.log('\n🎉 Report generation completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Report generation failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { generateBothFormats };
