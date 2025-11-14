const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const path = require('path');

// Generate sample data for CSV
function generateSampleData(count = 10000) {
  const categories = [
    'Electronics', 'Clothing & Fashion', 'Home & Garden', 'Sports & Outdoors',
    'Books & Media', 'Toys & Games', 'Health & Beauty', 'Automotive',
    'Food & Beverages', 'Office Supplies'
  ];

  const products = [
    'Smartphone', 'Laptop', 'Tablet', 'T-Shirt', 'Jeans', 'Sofa', 'Chair', 'Bicycle',
    'Book', 'Toy', 'Shampoo', 'Car Battery', 'Coffee', 'Pen', 'Watch', 'Camera',
    'Shoes', 'Bed', 'Basketball', 'Magazine', 'Game', 'Lotion', 'Tire', 'Tea',
    'Notebook', 'Headphones', 'Dress', 'Table', 'Tennis Racket', 'Novel', 'Puzzle',
    'Soap', 'Motor Oil', 'Chocolate', 'Pencil', 'Smart TV', 'Jacket', 'Lamp',
    'Football', 'Textbook', 'Action Figure', 'Perfume', 'Brake Pads', 'Candy',
    'Stapler', 'Gaming Console', 'Sweater', 'Pillow', 'Soccer Ball', 'Comic Book',
    'Doll', 'Cologne', 'Air Filter', 'Chips', 'Paper', 'Monitor', 'Coat',
    'Blanket', 'Golf Clubs', 'Cookbook', 'Toy Car', 'Deodorant', 'Oil Filter',
    'Cookies', 'Binder', 'Keyboard', 'Scarf', 'Curtains', 'Baseball Bat',
    'Magazine', 'Building Blocks', 'Toothpaste', 'Spark Plugs', 'Crackers',
    'Folder', 'Mouse', 'Gloves', 'Rug', 'Hockey Stick', 'Newspaper',
    'Board Game', 'Toothbrush', 'Headlight', 'Cereal', 'Envelope', 'Router',
    'Belt', 'Lamp', 'Skateboard', 'E-book', 'Card Game', 'Hair Dryer',
    'Taillight', 'Pasta', 'Marker', 'Power Bank', 'Handbag', 'Plant Pot',
    'Rollerblades', 'Audiobook', 'Video Game', 'Straightener', 'Wiper Blades',
    'Rice', 'Highlighter', 'USB Cable', 'Backpack', 'Garden Tools', 'Tent',
    'CD', 'Remote Control', 'Razor', 'Car Wax', 'Canned Food', 'Eraser',
    'Webcam', 'Sunglasses', 'Lawn Mower', 'Sleeping Bag', 'Vinyl Record',
    'Stuffed Animal', 'Trimming Set', 'Cleaning Supplies', 'Frozen Food', 'Ruler',
    'Microphone', 'Watch', 'Hose', 'Backpack', 'DVD', 'LEGO Set', 'Nail Polish',
    'Floor Mats', 'Fresh Vegetables', 'Scissors', 'Printer', 'Necklace',
    'Sprinkler', 'Hiking Boots', 'Blu-ray', 'Model Kit', 'Face Mask', 'Seat Covers',
    'Fresh Fruits', 'Glue', 'Scanner', 'Bracelet', 'Kitchen Appliance', 'Compass',
    'Video Game', 'Art Set', 'Sunscreen', 'Phone Holder', 'Meat', 'Tape',
    'External Hard Drive', 'Ring', 'Blender', 'GPS Device', 'Handheld Game',
    'Moisturizer', 'GPS Navigator', 'Fish', 'Calculator', 'Graphics Card',
    'Socks', 'Toaster', 'Binoculars', 'VR Game', 'Serum', 'Dash Cam', 'Bread',
    'Desk Organizer', 'Motherboard', 'Underwear', 'Coffee Maker', 'Fishing Rod',
    'PC Game', 'Toner', 'Cheese', 'File Cabinet', 'RAM', 'Pajamas', 'Microwave',
    'Kayak', 'Mobile Game', 'Mouse Pad', 'Milk', 'Printer Paper', 'Processor',
    'Swimsuit', 'Dishwasher', 'Paddle', 'Tabletop Game', 'Desk Lamp', 'Chair Mat',
    'Sportswear', 'Refrigerator', 'Yoga Mat', 'Strategy Game', 'Whiteboard',
    'Bulletin Board', 'Suit', 'Stove', 'Dumbbells', 'Family Game', 'Calendar',
    'Planner', 'Tie', 'Oven', 'Treadmill', 'Party Game', 'Business Cards'
  ];

  const data = [];
  
  for (let i = 1; i <= count; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const product = products[Math.floor(Math.random() * products.length)];
    const price = (Math.random() * 1000 + 5).toFixed(2);
    const quantity = Math.floor(Math.random() * 100) + 1;
    const sku = `SKU${String(i).padStart(6, '0')}`;
    const image = `https://picsum.photos/seed/product${i}/400/300.jpg`;
    
    data.push({
      id: i,
      name: `${product} - ${category}`,
      category: category,
      price: parseFloat(price),
      quantity: quantity,
      sku: sku,
      image: image,
      description: `High-quality ${product.toLowerCase()} from ${category.toLowerCase()} category. Perfect for everyday use.`,
      created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  }
  
  return data;
}

// Generate CSV file
async function generateCSV(filename = 'products-10k.csv', count = 10000) {
  try {
    console.log(`Generating CSV with ${count} products...`);
    
    const csvWriter = createCsvWriter({
      path: path.join(__dirname, '..', '..', 'generated-files', filename),
      header: [
        { id: 'id', title: 'ID' },
        { id: 'name', title: 'Product Name' },
        { id: 'category', title: 'Category' },
        { id: 'price', title: 'Price' },
        { id: 'quantity', title: 'Quantity' },
        { id: 'sku', title: 'SKU' },
        { id: 'image', title: 'Image URL' },
        { id: 'description', title: 'Description' },
        { id: 'created_at', title: 'Created Date' }
      ]
    });

    const data = generateSampleData(count);
    await csvWriter.writeRecords(data);
    
    console.log(`✅ CSV file generated successfully: ${filename}`);
    console.log(`📁 Location: generated-files/${filename}`);
    console.log(`📊 Records: ${count}`);
    
  } catch (error) {
    console.error('❌ Error generating CSV:', error);
    throw error;
  }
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
const filename = args[1] || `products-${count}.csv`;

if (require.main === module) {
  generateCSV(filename, count)
    .then(() => {
      console.log('CSV generation completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('CSV generation failed:', error);
      process.exit(1);
    });
}

module.exports = { generateCSV, generateSampleData };
