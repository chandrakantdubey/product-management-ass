require('dotenv').config();
const pool = require('../config/database');

async function seedDatabase() {
  try {
    console.log('Seeding database with sample data...');

    // Check if data already exists
    const existingCategories = await pool.query('SELECT COUNT(*) FROM categories');
    const existingProducts = await pool.query('SELECT COUNT(*) FROM products');

    if (parseInt(existingCategories.rows[0].count) >= 10 && parseInt(existingProducts.rows[0].count) >= 300) {
      console.log('Database already seeded with sufficient data, skipping...');
      return;
    }

    // Only seed if database is empty to prevent duplication
    if (parseInt(existingCategories.rows[0].count) > 0 || parseInt(existingProducts.rows[0].count) > 0) {
      console.log('Database already contains data, skipping seeding...');
      return;
    }

    // Seed categories
    const categories = [
      'Electronics',
      'Clothing & Fashion',
      'Home & Garden',
      'Sports & Outdoors',
      'Books & Media',
      'Toys & Games',
      'Health & Beauty',
      'Automotive',
      'Food & Beverages',
      'Office Supplies'
    ];

    console.log('Adding categories...');
    const insertedCategories = [];
    for (const categoryName of categories) {
      const result = await pool.query(
        'INSERT INTO categories (name, unique_id) VALUES ($1, generate_unique_id($2)) RETURNING id, unique_id',
        [categoryName, 'CAT']
      );
      insertedCategories.push({
        id: result.rows[0].id,
        name: categoryName,
        unique_id: result.rows[0].unique_id
      });
    }

    console.log(`Added ${insertedCategories.length} categories`);

    // Generate products
    console.log('Adding products...');
    const products = [];
    
    // Product templates for each category
    const productTemplates = {
      'Electronics': [
        'Smartphone', 'Laptop', 'Tablet', 'Smart Watch', 'Headphones',
        'Bluetooth Speaker', 'Camera', 'Gaming Console', 'Monitor', 'Keyboard',
        'Mouse', 'Router', 'Power Bank', 'USB Cable', 'Webcam',
        'Microphone', 'Printer', 'Scanner', 'External Hard Drive', 'Graphics Card',
        'Motherboard', 'RAM', 'Processor', 'Cooling Fan', 'Power Supply',
        'Case', 'Controller', 'VR Headset', 'Smart TV', 'Streaming Device'
      ],
      'Clothing & Fashion': [
        'T-Shirt', 'Jeans', 'Dress', 'Jacket', 'Sweater',
        'Shoes', 'Sneakers', 'Boots', 'Sandals', 'Hat',
        'Scarf', 'Gloves', 'Belt', 'Handbag', 'Backpack',
        'Sunglasses', 'Watch', 'Necklace', 'Bracelet', 'Ring',
        'Socks', 'Underwear', 'Pajamas', 'Swimsuit', 'Sportswear',
        'Suit', 'Tie', 'Shirt', 'Pants', 'Shorts',
        'Skirt', 'Blouse', 'Coat', 'Vest', 'Cardigan'
      ],
      'Home & Garden': [
        'Sofa', 'Chair', 'Table', 'Bed', 'Mattress',
        'Pillow', 'Blanket', 'Curtains', 'Rug', 'Lamp',
        'Plant Pot', 'Garden Tools', 'Lawn Mower', 'Hose', 'Sprinkler',
        'Kitchen Appliance', 'Blender', 'Toaster', 'Coffee Maker', 'Microwave',
        'Dishwasher', 'Refrigerator', 'Stove', 'Oven', 'Washing Machine',
        'Vacuum Cleaner', 'Air Purifier', 'Humidifier', 'Fan', 'Heater',
        'Shelf', 'Cabinet', 'Desk', 'Mirror', 'Clock'
      ],
      'Sports & Outdoors': [
        'Bicycle', 'Tennis Racket', 'Basketball', 'Football', 'Soccer Ball',
        'Golf Clubs', 'Baseball Bat', 'Hockey Stick', 'Skateboard', 'Rollerblades',
        'Tent', 'Sleeping Bag', 'Backpack', 'Hiking Boots', 'Compass',
        'GPS Device', 'Binoculars', 'Fishing Rod', 'Kayak', 'Paddle',
        'Yoga Mat', 'Dumbbells', 'Treadmill', 'Exercise Bike', 'Jump Rope',
        'Resistance Bands', 'Punching Bag', 'Running Shoes', 'Sports Watch', 'Water Bottle',
        'Helmet', 'Pads', 'Gloves', 'Jersey', 'Shorts'
      ],
      'Books & Media': [
        'Fiction Novel', 'Non-Fiction Book', 'Textbook', 'Comic Book', 'Magazine',
        'Newspaper', 'E-book Reader', 'Audiobook', 'CD', 'Vinyl Record',
        'DVD', 'Blu-ray', 'Video Game', 'Board Game', 'Puzzle',
        'Art Book', 'Photography Book', 'Cookbook', 'Travel Guide', 'Dictionary',
        'Encyclopedia', 'Biography', 'Poetry Book', 'Science Fiction', 'Mystery Novel',
        'Romance Novel', 'History Book', 'Self-Help Book', 'Children Book', 'Art Supplies'
      ],
      'Toys & Games': [
        'Action Figure', 'Doll', 'Toy Car', 'Building Blocks', 'Puzzle Game',
        'Board Game', 'Card Game', 'Video Game', 'Remote Control Toy', 'Stuffed Animal',
        'LEGO Set', 'Model Kit', 'Art Set', 'Science Kit', 'Musical Toy',
        'Educational Toy', 'Outdoor Toy', 'Riding Toy', 'Pretend Play Toy', 'Electronic Toy',
        'Game Console', 'Handheld Game', 'VR Game', 'PC Game', 'Mobile Game',
        'Tabletop Game', 'Strategy Game', 'Family Game', 'Party Game', 'Trivia Game'
      ],
      'Health & Beauty': [
        'Shampoo', 'Conditioner', 'Soap', 'Lotion', 'Cream',
        'Makeup', 'Lipstick', 'Mascara', 'Foundation', 'Eyeshadow',
        'Perfume', 'Cologne', 'Deodorant', 'Toothpaste', 'Toothbrush',
        'Hair Dryer', 'Straightener', 'Razor', 'Trimming Set', 'Nail Polish',
        'Face Mask', 'Sunscreen', 'Moisturizer', 'Serum', 'Toner',
        'Vitamins', 'Supplements', 'First Aid Kit', 'Thermometer', 'Blood Pressure Monitor'
      ],
      'Automotive': [
        'Car Battery', 'Motor Oil', 'Tire', 'Brake Pads', 'Air Filter',
        'Oil Filter', 'Spark Plugs', 'Headlight', 'Taillight', 'Wiper Blades',
        'Car Wax', 'Cleaning Supplies', 'Floor Mats', 'Seat Covers', 'Phone Holder',
        'GPS Navigator', 'Dash Cam', 'Car Charger', 'Jumper Cables', 'Tool Kit',
        'Jack', 'Tire Pressure Gauge', 'Coolant', 'Brake Fluid', 'Transmission Fluid',
        'Steering Wheel Cover', 'Rearview Mirror', 'Cargo Carrier', 'Roof Rack', 'Trailer Hitch'
      ],
      'Food & Beverages': [
        'Coffee Beans', 'Tea Bags', 'Chocolate', 'Candy', 'Chips',
        'Cookies', 'Crackers', 'Cereal', 'Pasta', 'Rice',
        'Canned Food', 'Frozen Food', 'Fresh Vegetables', 'Fresh Fruits', 'Meat',
        'Fish', 'Bread', 'Cheese', 'Milk', 'Juice',
        'Soda', 'Water', 'Wine', 'Beer', 'Snacks',
        'Spices', 'Cooking Oil', 'Flour', 'Sugar', 'Salt'
      ],
      'Office Supplies': [
        'Pen', 'Pencil', 'Notebook', 'Paper', 'Stapler',
        'Paper Clips', 'Binder', 'Folder', 'Envelope', 'Marker',
        'Highlighter', 'Eraser', 'Ruler', 'Scissors', 'Glue',
        'Tape', 'Calculator', 'Desk Organizer', 'File Cabinet', 'Printer Paper',
        'Ink Cartridge', 'Toner', 'Mouse Pad', 'Desk Lamp', 'Chair Mat',
        'Whiteboard', 'Bulletin Board', 'Calendar', 'Planner', 'Business Cards'
      ]
    };

    // Generate products for each category
    for (const category of insertedCategories) {
      const templates = productTemplates[category.name] || [];
      const productsPerCategory = Math.floor(300 / insertedCategories.length);
      
      for (let i = 0; i < productsPerCategory; i++) {
        const templateName = templates[i % templates.length] || `Product ${i + 1}`;
        const productName = `${templateName} - ${category.name}`;
        const price = (Math.random() * 500 + 10).toFixed(2);
        const image = `https://picsum.photos/seed/${category.name.replace(/\s+/g, '')}${i}/400/300.jpg`;
        
        const result = await pool.query(
          'INSERT INTO products (name, image, price, unique_id, category_id) VALUES ($1, $2, $3, generate_unique_id($4), $5) RETURNING id, unique_id',
          [productName, image, price, 'PROD', category.id]
        );
        
        products.push({
          id: result.rows[0].id,
          name: productName,
          price: price,
          image: image,
          category_id: category.id,
          unique_id: result.rows[0].unique_id
        });
      }
    }

    // Add remaining products to reach exactly 300
    const remainingProducts = 300 - products.length;
    for (let i = 0; i < remainingProducts; i++) {
      const randomCategory = insertedCategories[Math.floor(Math.random() * insertedCategories.length)];
      const productName = `Extra Product ${i + 1} - ${randomCategory.name}`;
      const price = (Math.random() * 500 + 10).toFixed(2);
      const image = `https://picsum.photos/seed/extra${i}/400/300.jpg`;
      
      await pool.query(
        'INSERT INTO products (name, image, price, unique_id, category_id) VALUES ($1, $2, $3, generate_unique_id($4), $5)',
        [productName, image, price, 'PROD', randomCategory.id]
      );
    }

    console.log(`Added ${products.length + remainingProducts} products`);
    console.log('Database seeding completed successfully!');

    // Show final counts
    const finalCategories = await pool.query('SELECT COUNT(*) FROM categories');
    const finalProducts = await pool.query('SELECT COUNT(*) FROM products');
    
    console.log(`Final database state: ${finalCategories.rows[0].count} categories, ${finalProducts.rows[0].count} products`);

  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = seedDatabase;
