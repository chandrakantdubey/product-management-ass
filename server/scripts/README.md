# Report Generation Scripts

This directory contains Node.js scripts to generate CSV and Excel files with sample product data.

## Available Scripts

### 1. generate-csv.js
Generates a CSV file with sample product data.

**Usage:**
```bash
# Generate 10,000 products (default)
node scripts/generate-csv.js

# Generate custom number of products
node scripts/generate-csv.js 5000

# Generate with custom filename
node scripts/generate-csv.js 5000 my-products.csv

# Using npm script
npm run generate-csv
npm run generate-csv -- 5000 custom-file.csv
```

### 2. generate-excel.js
Generates an Excel file with sample product data and includes a summary sheet with statistics.

**Usage:**
```bash
# Generate 10,000 products (default)
node scripts/generate-excel.js

# Generate custom number of products
node scripts/generate-excel.js 5000

# Generate with custom filename
node scripts/generate-excel.js 5000 my-products.xlsx

# Using npm script
npm run generate-excel
npm run generate-excel -- 5000 custom-file.xlsx
```

### 3. generate-reports.js
Combined script that can generate both CSV and Excel files, or individual formats.

**Usage:**
```bash
# Show help menu
node scripts/generate-reports.js help

# Generate both CSV and Excel (default)
node scripts/generate-reports.js

# Generate both with custom count and filename
node scripts/generate-reports.js 5000 products-5k

# Generate CSV only
node scripts/generate-reports.js csv 10000
node scripts/generate-reports.js csv 5000 my-products.csv

# Generate Excel only
node scripts/generate-reports.js excel 10000
node scripts/generate-reports.js excel 5000 my-products.xlsx

# Generate both explicitly
node scripts/generate-reports.js both 25000

# Using npm script
npm run generate-reports
npm run generate-reports -- 5000 products-5k
npm run generate-reports -- csv 10000
npm run generate-reports -- excel 5000
npm run generate-reports -- both 25000
```

## Data Structure

The generated files contain the following columns:

- **ID**: Unique identifier for each product
- **Product Name**: Name of the product with category suffix
- **Category**: Product category (10 different categories)
- **Price**: Random price between $5.00 and $1005.00
- **Quantity**: Random quantity between 1 and 100
- **SKU**: Generated SKU code (SKU000001 format)
- **Image URL**: Placeholder image URL from Picsum Photos
- **Description**: Product description
- **Created Date**: Random creation date within the last year

### Categories
The scripts generate products across these 10 categories:
1. Electronics
2. Clothing & Fashion
3. Home & Garden
4. Sports & Outdoors
5. Books & Media
6. Toys & Games
7. Health & Beauty
8. Automotive
9. Food & Beverages
10. Office Supplies

## Excel Features

The Excel file includes two sheets:

### Products Sheet
Contains all the product data with properly formatted columns.

### Summary Sheet
Includes statistics such as:
- Total products count
- Total inventory value
- Average price and quantity
- Category breakdown
- Price range distribution

## Output Files

Generated files are saved to the `generated-files/` directory in the project root:
```
generated-files/
├── products-10k.csv
├── products-10k.xlsx
└── custom-filename.ext
```

## Examples

### Generate 10,000 products in both formats
```bash
npm run generate-reports
```

### Generate 5,000 products with custom filename
```bash
npm run generate-reports -- 5000 sample-data
```

### Generate only CSV with 25,000 products
```bash
npm run generate-reports -- csv 25000 large-dataset.csv
```

### Generate only Excel with statistics
```bash
npm run generate-reports -- excel 15000 detailed-report.xlsx
```

## Performance Notes

- Generating 10,000 records typically takes 1-3 seconds
- Memory usage scales with the number of records
- For very large datasets (100,000+ records), consider generating in batches
- Excel files include summary statistics and are larger than CSV files

## Dependencies

The scripts use these npm packages:
- `csv-writer`: For CSV generation
- `xlsx`: For Excel generation
- `path`: For file path handling
- `fs`: For directory creation

These are already included in the project's package.json dependencies.
