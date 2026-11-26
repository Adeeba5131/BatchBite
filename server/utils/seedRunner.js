const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Business = require('../models/Business');
const Product = require('../models/Product');
const Batch = require('../models/Batch');
const Order = require('../models/Order');
const { getSeedData } = require('./seedData');

const runSeed = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/batchbite_db';
    console.log(`Connecting to MongoDB for seeding: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Business.deleteMany({}),
      Product.deleteMany({}),
      Batch.deleteMany({}),
      Order.deleteMany({}),
    ]);

    console.log('Creating users...');
    const { users } = await getSeedData();
    const createdUsers = await User.create(users);

    const ownerClara = createdUsers.find((u) => u.email === 'owner@sweetcrust.com');
    const ownerMaya = createdUsers.find((u) => u.email === 'maya@tiffinbox.com');
    const customerAlex = createdUsers.find((u) => u.email === 'customer@batchbite.com');
    const customerSarah = createdUsers.find((u) => u.email === 'sarah@batchbite.com');

    console.log('Creating businesses...');
    const businessClara = await Business.create({
      ownerId: ownerClara._id,
      businessName: 'Sweet Crust Artisan Bakes',
      tagline: 'Handcrafted Small-Batch Sourdough, Pastries & Rich Brownies',
      description:
        'Craft bakery located in Portland. We bake in limited weekend batches using organic flour, French cultured butter, and 70% dark Belgian chocolate. Pre-order early before the batch sells out!',
      category: 'Bakery & Pastries',
      contactNumber: '+1 (555) 234-5678',
      email: 'hello@sweetcrustbakes.com',
      address: '142 Maplewood Avenue, Kitchen Studio #2B, Portland, OR',
      pickupInstructions:
        'Please enter through the garden gate on the left side. Ring the kitchen bell #2B. Please bring an insulated bag if picking up chilled cheesecakes.',
      bannerUrl:
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
      logoUrl:
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
      instagram: '@sweetcrustbakes',
      whatsapp: '+15552345678',
    });

    const businessMaya = await Business.create({
      ownerId: ownerMaya._id,
      businessName: 'Mama Maya Homestyle Tiffins',
      tagline: 'Authentic Indian Slow-Cooked Weekend Tiffins & Biryani Pots',
      description:
        'Homestyle tiffin kitchen cooking authentic royal Dum Biryanis and slow-simmered gravies prepared fresh on Friday and Saturday evenings. Never frozen, strictly fresh spices.',
      category: 'Homestyle Meals & Tiffins',
      contactNumber: '+1 (555) 876-5432',
      email: 'orders@mamamayatiffin.com',
      address: '88 Sunnyvale Court, San Jose, CA',
      pickupInstructions:
        'Drive into the driveway; your sealed hot box will be ready at the front porch table with your name tag.',
      bannerUrl:
        'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80',
      logoUrl:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80',
      instagram: '@mamamayakitchen',
      whatsapp: '+15558765432',
    });

    console.log('Creating products for Sweet Crust...');
    const productsClara = await Product.create([
      {
        businessId: businessClara._id,
        name: 'Signature Dark Chocolate Brownie Box (6 pcs)',
        description:
          'Fudgy, crinkly-top double chocolate brownies made with 70% Callebaut dark chocolate and Maldon sea salt flakes.',
        category: 'Brownies & Bars',
        price: 24.5,
        unit: 'box of 6',
        imageUrl:
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
        dietary: ['Vegetarian'],
        ingredients: ['70% Dark Chocolate', 'French Butter', 'Free-range Eggs', 'Organic Flour', 'Maldon Salt'],
        allergens: ['Dairy', 'Eggs', 'Gluten'],
      },
      {
        businessId: businessClara._id,
        name: 'Country Sourdough Loaf (36-hr Fermentation)',
        description:
          'Naturally leavened sourdough with a blistered crunchy crust and an open, airy, custard-like crumb. Baked on baking stone.',
        category: 'Artisan Breads',
        price: 11.0,
        unit: 'loaf (850g)',
        imageUrl:
          'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=800&q=80',
        dietary: ['Vegan', 'Dairy-Free'],
        ingredients: ['Organic Bread Flour', 'Whole Rye', 'Filtered Water', 'Sea Salt', 'Wild Sourdough Starter'],
        allergens: ['Gluten'],
      },
      {
        businessId: businessClara._id,
        name: 'Cardamom & Vanilla Brioche Cinnamon Rolls (4 pcs)',
        description:
          'Fluffy, pillowy brioche dough swirled with aromatic Ceylon cinnamon, crushed cardamom, and topped with whipped cream cheese glaze.',
        category: 'Pastries & Buns',
        price: 18.0,
        unit: 'box of 4',
        imageUrl:
          'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
        dietary: ['Vegetarian'],
        ingredients: ['Enriched Brioche Dough', 'Ceylon Cinnamon', 'Green Cardamom', 'Cream Cheese', 'Pure Vanilla'],
        allergens: ['Dairy', 'Eggs', 'Gluten'],
      },
      {
        businessId: businessClara._id,
        name: 'Basque Burnt Cheesecake Slice (Pack of 2)',
        description:
          'Caramelized burnt crust on top with an ultra-creamy, molten center that melts in your mouth.',
        category: 'Cakes & Pies',
        price: 16.0,
        unit: 'pack of 2',
        imageUrl:
          'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
        dietary: ['Vegetarian', 'Gluten-Free'],
        ingredients: ['Philadelphia Cream Cheese', 'Heavy Cream', 'Organic Eggs', 'Madagascar Vanilla Bean'],
        allergens: ['Dairy', 'Eggs'],
      },
    ]);

    console.log('Creating products for Mama Maya...');
    const productsMaya = await Product.create([
      {
        businessId: businessMaya._id,
        name: 'Awadhi Shahi Dum Biryani (1kg Family Pot)',
        description:
          'Fragrant long-grain aged basmati layered with marinated cottage cheese/paneer, caramelized onions, saffron milk, and fresh mint sealed in clay pot.',
        category: 'Rice & Bowls',
        price: 32.0,
        unit: '1kg pot (serves 3-4)',
        imageUrl:
          'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
        dietary: ['Vegetarian', 'Gluten-Free'],
        ingredients: ['Aged Basmati Rice', 'Paneer', 'Saffron', 'Brown Onions', 'Cardamom', 'Ghee'],
        allergens: ['Dairy'],
      },
      {
        businessId: businessMaya._id,
        name: 'Melt-in-Mouth Gulab Jamun Jar (8 pcs)',
        description:
          'Hand-rolled khoya dumplings fried in pure desi ghee, soaked in rose cardamom sugar syrup.',
        category: 'Desserts',
        price: 14.0,
        unit: 'glass jar (8 pcs)',
        imageUrl:
          'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
        dietary: ['Vegetarian'],
        ingredients: ['Fresh Khoya', 'Desi Ghee', 'Cardamom', 'Damascus Rose Water', 'Saffron'],
        allergens: ['Dairy'],
      },
    ]);

    console.log('Creating batches...');
    const now = new Date();

    // Batch 1: Clara's Weekend Drop - OPEN (Deadline 2 days from now, Pickup 3 days from now)
    const deadline1 = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const prep1 = new Date(now.getTime() + 70 * 60 * 60 * 1000);
    const pickup1 = new Date(now.getTime() + 72 * 60 * 60 * 1000);

    const batch1 = await Batch.create({
      businessId: businessClara._id,
      title: 'Saturday Artisan Pastry & Sourdough Drop',
      description:
        'Limited weekend bake! Our legendary 36-hr sourdough loaves, warm brioche cinnamon rolls, and decadent Belgian chocolate brownies. Reserve before Friday cutoff!',
      orderDeadline: deadline1,
      preparationDate: prep1,
      pickupDate: pickup1,
      pickupStartTime: '10:00 AM',
      pickupEndTime: '02:00 PM',
      pickupLocation: '142 Maplewood Avenue, Garden Porch, Portland, OR',
      status: 'Open',
      items: [
        {
          productId: productsClara[0]._id,
          productName: productsClara[0].name,
          productCategory: productsClara[0].category,
          productImage: productsClara[0].imageUrl,
          unitPrice: 24.5,
          availableQuantity: 20,
          reservedQuantity: 4, // 16 remaining
        },
        {
          productId: productsClara[1]._id,
          productName: productsClara[1].name,
          productCategory: productsClara[1].category,
          productImage: productsClara[1].imageUrl,
          unitPrice: 11.0,
          availableQuantity: 15,
          reservedQuantity: 3, // 12 remaining
        },
        {
          productId: productsClara[2]._id,
          productName: productsClara[2].name,
          productCategory: productsClara[2].category,
          productImage: productsClara[2].imageUrl,
          unitPrice: 18.0,
          availableQuantity: 12,
          reservedQuantity: 6, // 6 remaining
        },
      ],
      notes: 'Brownies can be kept refrigerated for up to 6 days. Sourdough is best consumed within 3 days or sliced and frozen.',
    });

    // Batch 2: Clara's Midweek Cheesecake Drop (Status: Preparing)
    const deadline2 = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago
    const prep2 = new Date(now.getTime() + 4 * 60 * 60 * 1000);
    const pickup2 = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const batch2 = await Batch.create({
      businessId: businessClara._id,
      title: 'Midweek Basque Burnt Cheesecake Drop',
      description:
        'Midweek special small batch of velvety Basque Burnt Cheesecakes. Baked fresh today, chilled overnight.',
      orderDeadline: deadline2,
      preparationDate: prep2,
      pickupDate: pickup2,
      pickupStartTime: '01:00 PM',
      pickupEndTime: '05:00 PM',
      pickupLocation: '142 Maplewood Avenue, Kitchen Studio #2B, Portland, OR',
      status: 'Preparing',
      items: [
        {
          productId: productsClara[3]._id,
          productName: productsClara[3].name,
          productCategory: productsClara[3].category,
          productImage: productsClara[3].imageUrl,
          unitPrice: 16.0,
          availableQuantity: 10,
          reservedQuantity: 8, // 2 remaining
        },
      ],
    });

    // Batch 3: Maya's Dum Biryani Weekend Feast - OPEN
    const deadline3 = new Date(now.getTime() + 36 * 60 * 60 * 1000);
    const prep3 = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const pickup3 = new Date(now.getTime() + 52 * 60 * 60 * 1000);

    const batch3 = await Batch.create({
      businessId: businessMaya._id,
      title: 'Friday Night Royal Dum Biryani & Sweet Feast',
      description:
        'Slow dum-cooked royal Biryani pots paired with golden melt-in-mouth Gulab Jamuns. Sealed in traditional clay pots.',
      orderDeadline: deadline3,
      preparationDate: prep3,
      pickupDate: pickup3,
      pickupStartTime: '05:30 PM',
      pickupEndTime: '08:00 PM',
      pickupLocation: '88 Sunnyvale Court, Front Porch, San Jose, CA',
      status: 'Open',
      items: [
        {
          productId: productsMaya[0]._id,
          productName: productsMaya[0].name,
          productCategory: productsMaya[0].category,
          productImage: productsMaya[0].imageUrl,
          unitPrice: 32.0,
          availableQuantity: 18,
          reservedQuantity: 5,
        },
        {
          productId: productsMaya[1]._id,
          productName: productsMaya[1].name,
          productCategory: productsMaya[1].category,
          productImage: productsMaya[1].imageUrl,
          unitPrice: 14.0,
          availableQuantity: 25,
          reservedQuantity: 7,
        },
      ],
    });

    console.log('Creating sample orders...');
    // Order 1: Alex placed on batch1 (Active: Pending)
    await Order.create({
      orderNumber: 'BB-20261118-1001',
      customerId: customerAlex._id,
      businessId: businessClara._id,
      batchId: batch1._id,
      batchTitle: batch1.title,
      items: [
        {
          productId: productsClara[0]._id,
          productName: productsClara[0].name,
          productImage: productsClara[0].imageUrl,
          unitPrice: 24.5,
          quantity: 2,
          subtotal: 49.0,
        },
        {
          productId: productsClara[1]._id,
          productName: productsClara[1].name,
          productImage: productsClara[1].imageUrl,
          unitPrice: 11.0,
          quantity: 1,
          subtotal: 11.0,
        },
      ],
      totalAmount: 60.0,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          changedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
          note: 'Pre-order placed by customer Alex Rivera.',
        },
      ],
      customerNotes: 'Please pack in a gift box if possible. Thank you!',
      pickupDetails: {
        customerName: 'Alex Rivera',
        customerPhone: '+1 (555) 901-2345',
        customerEmail: 'customer@batchbite.com',
        pickupDate: batch1.pickupDate,
        pickupTimeWindow: '10:00 AM - 02:00 PM',
        pickupLocation: batch1.pickupLocation,
      },
      paymentMethod: 'Pay on Pickup (Cash / UPI / Card)',
      paymentStatus: 'Pending',
    });

    // Order 2: Sarah placed on batch1 (Confirmed)
    await Order.create({
      orderNumber: 'BB-20261118-1002',
      customerId: customerSarah._id,
      businessId: businessClara._id,
      batchId: batch1._id,
      batchTitle: batch1.title,
      items: [
        {
          productId: productsClara[0]._id,
          productName: productsClara[0].name,
          productImage: productsClara[0].imageUrl,
          unitPrice: 24.5,
          quantity: 2,
          subtotal: 49.0,
        },
        {
          productId: productsClara[2]._id,
          productName: productsClara[2].name,
          productImage: productsClara[2].imageUrl,
          unitPrice: 18.0,
          quantity: 2,
          subtotal: 36.0,
        },
        {
          productId: productsClara[1]._id,
          productName: productsClara[1].name,
          productImage: productsClara[1].imageUrl,
          unitPrice: 11.0,
          quantity: 2,
          subtotal: 22.0,
        },
      ],
      totalAmount: 107.0,
      status: 'Confirmed',
      statusHistory: [
        {
          status: 'Pending',
          changedAt: new Date(now.getTime() - 8 * 60 * 60 * 1000),
          note: 'Pre-order placed.',
        },
        {
          status: 'Confirmed',
          changedAt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
          note: 'Order confirmed by Chef Clara Bennett.',
        },
      ],
      customerNotes: 'Extra cinnamon glaze on rolls please!',
      pickupDetails: {
        customerName: 'Sarah Chen',
        customerPhone: '+1 (555) 432-1098',
        customerEmail: 'sarah@batchbite.com',
        pickupDate: batch1.pickupDate,
        pickupTimeWindow: '10:00 AM - 02:00 PM',
        pickupLocation: batch1.pickupLocation,
      },
      paymentMethod: 'Pay on Pickup (Cash / UPI / Card)',
      paymentStatus: 'Pending',
    });

    // Order 3: Past completed order for Alex
    await Order.create({
      orderNumber: 'BB-20261110-0988',
      customerId: customerAlex._id,
      businessId: businessClara._id,
      batchId: batch2._id,
      batchTitle: batch2.title,
      items: [
        {
          productId: productsClara[3]._id,
          productName: productsClara[3].name,
          productImage: productsClara[3].imageUrl,
          unitPrice: 16.0,
          quantity: 2,
          subtotal: 32.0,
        },
      ],
      totalAmount: 32.0,
      status: 'Completed',
      statusHistory: [
        { status: 'Pending', changedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), note: 'Placed' },
        { status: 'Confirmed', changedAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000), note: 'Confirmed' },
        { status: 'Preparing', changedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), note: 'Baking' },
        { status: 'Ready', changedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), note: 'Boxed' },
        { status: 'Completed', changedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), note: 'Picked up' },
      ],
      customerNotes: '',
      pickupDetails: {
        customerName: 'Alex Rivera',
        customerPhone: '+1 (555) 901-2345',
        customerEmail: 'customer@batchbite.com',
        pickupDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        pickupTimeWindow: '01:00 PM - 05:00 PM',
        pickupLocation: businessClara.address,
      },
      paymentMethod: 'Pay on Pickup (Cash / UPI / Card)',
      paymentStatus: 'Paid',
    });

    console.log('--- SEEDING COMPLETED SUCCESSFULLY ---');
    console.log('Demo Credentials:');
    console.log('1. Owner (Sweet Crust Bakery):');
    console.log('   Email: owner@sweetcrust.com');
    console.log('   Password: password123');
    console.log('2. Owner (Mama Maya Tiffins):');
    console.log('   Email: maya@tiffinbox.com');
    console.log('   Password: password123');
    console.log('3. Customer (Alex Rivera):');
    console.log('   Email: customer@batchbite.com');
    console.log('   Password: password123');
    console.log('4. Customer (Sarah Chen):');
    console.log('   Email: sarah@batchbite.com');
    console.log('   Password: password123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

runSeed();
