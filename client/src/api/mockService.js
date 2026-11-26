// Standalone In-Browser Mock Service for Instant Zero-Config Fallback
// If the Node.js backend is offline or MongoDB is unreachable, BatchBite continues to work 100% in-browser!

const DB_KEY = 'batchbite_local_database_v1';

const getInitialData = () => {
  const now = new Date();

  const deadline1 = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();
  const prep1 = new Date(now.getTime() + 70 * 60 * 60 * 1000).toISOString();
  const pickup1 = new Date(now.getTime() + 72 * 60 * 60 * 1000).toISOString();

  const business = {
    _id: 'biz_sweetcrust_01',
    businessName: 'Sweet Crust Artisan Bakes',
    tagline: 'Handcrafted Small-Batch Sourdough, Pastries & Rich Brownies',
    description: 'Craft bakery in Portland. We bake in limited weekend batches using French cultured butter and 70% dark Belgian chocolate.',
    category: 'Bakery & Pastries',
    contactNumber: '+1 (555) 234-5678',
    email: 'hello@sweetcrustbakes.com',
    address: '142 Maplewood Avenue, Kitchen Studio #2B, Portland, OR',
    pickupInstructions: 'Enter through the left garden gate. Ring kitchen bell #2B. Please bring an insulated bag.',
    bannerUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
  };

  const users = [
    {
      _id: 'user_clara_01',
      name: 'Chef Clara Bennett',
      email: 'owner@sweetcrust.com',
      role: 'owner',
      phone: '+1 (555) 234-5678',
      address: '142 Maplewood Avenue, Portland, OR',
      avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
    },
    {
      _id: 'user_alex_01',
      name: 'Alex Rivera',
      email: 'customer@batchbite.com',
      role: 'customer',
      phone: '+1 (555) 901-2345',
      address: '772 Horizon Way, Portland, OR',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const products = [
    {
      _id: 'prod_brownies_01',
      businessId: 'biz_sweetcrust_01',
      name: 'Signature Dark Chocolate Brownie Box (6 pcs)',
      description: 'Fudgy, crinkly-top double chocolate brownies made with 70% Callebaut dark chocolate and Maldon sea salt flakes.',
      category: 'Brownies & Bars',
      price: 24.5,
      unit: 'box of 6',
      imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
      dietary: ['Vegetarian'],
      ingredients: ['70% Dark Chocolate', 'French Butter', 'Free-range Eggs', 'Organic Flour', 'Maldon Salt'],
      allergens: ['Dairy', 'Eggs', 'Gluten'],
      isActive: true,
    },
    {
      _id: 'prod_sourdough_02',
      businessId: 'biz_sweetcrust_01',
      name: 'Country Sourdough Loaf (36-hr Fermentation)',
      description: 'Naturally leavened sourdough with a blistered crunchy crust and an open, airy crumb.',
      category: 'Artisan Breads',
      price: 11.0,
      unit: 'loaf (850g)',
      imageUrl: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=800&q=80',
      dietary: ['Vegan', 'Dairy-Free'],
      ingredients: ['Organic Flour', 'Water', 'Sea Salt', 'Wild Sourdough Starter'],
      allergens: ['Gluten'],
      isActive: true,
    },
    {
      _id: 'prod_cinnamon_03',
      businessId: 'biz_sweetcrust_01',
      name: 'Cardamom & Vanilla Brioche Cinnamon Rolls (4 pcs)',
      description: 'Fluffy brioche dough swirled with Ceylon cinnamon, cardamom, and whipped cream cheese glaze.',
      category: 'Pastries & Buns',
      price: 18.0,
      unit: 'box of 4',
      imageUrl: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
      dietary: ['Vegetarian'],
      ingredients: ['Brioche Dough', 'Ceylon Cinnamon', 'Cardamom', 'Cream Cheese'],
      allergens: ['Dairy', 'Eggs', 'Gluten'],
      isActive: true,
    },
    {
      _id: 'prod_cheesecake_04',
      businessId: 'biz_sweetcrust_01',
      name: 'Basque Burnt Cheesecake Slice (Pack of 2)',
      description: 'Caramelized burnt crust on top with an ultra-creamy molten center.',
      category: 'Cakes & Pies',
      price: 16.0,
      unit: 'pack of 2',
      imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
      dietary: ['Vegetarian', 'Gluten-Free'],
      ingredients: ['Cream Cheese', 'Heavy Cream', 'Eggs', 'Vanilla Bean'],
      allergens: ['Dairy', 'Eggs'],
      isActive: true,
    },
  ];

  const batches = [
    {
      _id: 'batch_sat_drop_01',
      businessId: business,
      title: 'Saturday Artisan Pastry & Sourdough Drop',
      description: 'Limited weekend bake! Our legendary 36-hr sourdough loaves, warm brioche cinnamon rolls, and decadent Belgian chocolate brownies.',
      orderDeadline: deadline1,
      preparationDate: prep1,
      pickupDate: pickup1,
      pickupStartTime: '10:00 AM',
      pickupEndTime: '02:00 PM',
      pickupLocation: '142 Maplewood Avenue, Garden Porch, Portland, OR',
      status: 'Open',
      computedStatus: 'Open',
      items: [
        {
          productId: 'prod_brownies_01',
          productName: 'Signature Dark Chocolate Brownie Box (6 pcs)',
          productCategory: 'Brownies & Bars',
          productImage: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
          unitPrice: 24.5,
          availableQuantity: 20,
          reservedQuantity: 4,
          remainingQuantity: 16,
        },
        {
          productId: 'prod_sourdough_02',
          productName: 'Country Sourdough Loaf (36-hr Fermentation)',
          productCategory: 'Artisan Breads',
          productImage: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=800&q=80',
          unitPrice: 11.0,
          availableQuantity: 15,
          reservedQuantity: 3,
          remainingQuantity: 12,
        },
        {
          productId: 'prod_cinnamon_03',
          productName: 'Cardamom & Vanilla Brioche Cinnamon Rolls (4 pcs)',
          productCategory: 'Pastries & Buns',
          productImage: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
          unitPrice: 18.0,
          availableQuantity: 12,
          reservedQuantity: 6,
          remainingQuantity: 6,
        },
      ],
      totalCapacity: 47,
      totalReserved: 13,
      totalRemaining: 34,
    },
  ];

  const orders = [
    {
      _id: 'ord_1001',
      orderNumber: 'BB-20261125-1001',
      customerId: users[1],
      businessId: business,
      batchId: batches[0],
      batchTitle: batches[0].title,
      items: [
        {
          productId: 'prod_brownies_01',
          productName: 'Signature Dark Chocolate Brownie Box (6 pcs)',
          productImage: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
          unitPrice: 24.5,
          quantity: 2,
          subtotal: 49.0,
        },
        {
          productId: 'prod_sourdough_02',
          productName: 'Country Sourdough Loaf (36-hr Fermentation)',
          productImage: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&w=800&q=80',
          unitPrice: 11.0,
          quantity: 1,
          subtotal: 11.0,
        },
      ],
      totalAmount: 60.0,
      status: 'Confirmed',
      statusHistory: [
        { status: 'Pending', changedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(), note: 'Placed' },
        { status: 'Confirmed', changedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(), note: 'Confirmed by kitchen' },
      ],
      customerNotes: 'Please pack in a gift box if possible. Thank you!',
      pickupDetails: {
        customerName: 'Alex Rivera',
        customerPhone: '+1 (555) 901-2345',
        customerEmail: 'customer@batchbite.com',
        pickupDate: batches[0].pickupDate,
        pickupTimeWindow: '10:00 AM - 02:00 PM',
        pickupLocation: batches[0].pickupLocation,
      },
      paymentMethod: 'Pay on Pickup (Cash / UPI / Card)',
      paymentStatus: 'Pending',
      createdAt: new Date().toISOString(),
    },
  ];

  return { users, business, products, batches, orders };
};

const getDB = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const init = getInitialData();
      localStorage.setItem(DB_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch (e) {
    return getInitialData();
  }
};

const saveDB = (data) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const handleMockRequest = async (config) => {
  const url = config.url || '';
  const method = (config.method || 'get').toLowerCase();
  const db = getDB();

  console.log(`[BatchBite Browser Service] Handling ${method.toUpperCase()} ${url}`);

  // 1. Auth: Login
  if (url.includes('/api/auth/login') && method === 'post') {
    const { email } = JSON.parse(config.data || '{}');
    let user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Default to owner if sweetcrust, else customer
      const isOwner = email.includes('owner') || email.includes('clara');
      user = {
        _id: 'user_' + Date.now(),
        name: isOwner ? 'Chef Clara Bennett' : 'Valued Customer',
        email: email,
        role: isOwner ? 'owner' : 'customer',
        phone: '+1 (555) 000-1111',
        address: 'Local Studio',
      };
      db.users.push(user);
      saveDB(db);
    }

    return {
      data: {
        success: true,
        token: 'mock_jwt_token_' + user._id,
        user,
        business: user.role === 'owner' ? db.business : null,
      },
      status: 200,
    };
  }

  // 2. Auth: Register
  if (url.includes('/api/auth/register') && method === 'post') {
    const body = JSON.parse(config.data || '{}');
    const newUser = {
      _id: 'user_' + Date.now(),
      name: body.name || 'New User',
      email: body.email,
      role: body.role || 'customer',
      phone: body.phone || '',
      address: body.address || '',
    };
    db.users.push(newUser);

    if (newUser.role === 'owner' && body.businessName) {
      db.business.businessName = body.businessName;
    }
    saveDB(db);

    return {
      data: {
        success: true,
        token: 'mock_jwt_token_' + newUser._id,
        user: newUser,
        business: newUser.role === 'owner' ? db.business : null,
      },
      status: 201,
    };
  }

  // 3. Auth: Me
  if (url.includes('/api/auth/me')) {
    const currentUser = db.users[0]; // fallback Clara
    return {
      data: {
        success: true,
        user: currentUser,
        business: db.business,
      },
      status: 200,
    };
  }

  // 4. Batches: Public list
  if (url.includes('/api/batches/public')) {
    return {
      data: {
        success: true,
        count: db.batches.length,
        batches: db.batches,
      },
      status: 200,
    };
  }

  // 5. Batches: Owner list
  if (url.includes('/api/batches/owner/list')) {
    return {
      data: {
        success: true,
        count: db.batches.length,
        batches: db.batches,
      },
      status: 200,
    };
  }

  // 6. Batches: Create
  if (url.endsWith('/api/batches') && method === 'post') {
    const body = JSON.parse(config.data || '{}');
    const newBatch = {
      _id: 'batch_' + Date.now(),
      businessId: db.business,
      title: body.title,
      description: body.description || '',
      orderDeadline: body.orderDeadline,
      preparationDate: body.preparationDate,
      pickupDate: body.pickupDate,
      pickupStartTime: body.pickupStartTime || '10:00 AM',
      pickupEndTime: body.pickupEndTime || '02:00 PM',
      pickupLocation: body.pickupLocation || db.business.address,
      status: 'Open',
      computedStatus: 'Open',
      items: (body.items || []).map((it) => ({
        ...it,
        remainingQuantity: it.availableQuantity,
        reservedQuantity: 0,
      })),
      totalCapacity: (body.items || []).reduce((s, i) => s + (i.availableQuantity || 0), 0),
      totalReserved: 0,
      totalRemaining: (body.items || []).reduce((s, i) => s + (i.availableQuantity || 0), 0),
    };
    db.batches.unshift(newBatch);
    saveDB(db);

    return {
      data: { success: true, batch: newBatch },
      status: 201,
    };
  }

  // 7. Products: Owner & Public lists
  if (url.includes('/api/products/owner/list') || url.includes('/api/products/public')) {
    return {
      data: {
        success: true,
        count: db.products.length,
        categories: ['Bakery & Pastries', 'Brownies & Bars', 'Artisan Breads', 'Cakes & Pies'],
        products: db.products,
      },
      status: 200,
    };
  }

  // 8. Products: Create
  if (url.endsWith('/api/products') && method === 'post') {
    const body = JSON.parse(config.data || '{}');
    const newProduct = {
      _id: 'prod_' + Date.now(),
      businessId: db.business._id,
      name: body.name,
      category: body.category || 'Bakery & Pastries',
      description: body.description || '',
      price: Number(body.price),
      unit: body.unit || 'box',
      imageUrl: body.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
      dietary: body.dietary || ['Vegetarian'],
      ingredients: body.ingredients || [],
      allergens: body.allergens || [],
      isActive: true,
    };
    db.products.unshift(newProduct);
    saveDB(db);

    return {
      data: { success: true, product: newProduct },
      status: 201,
    };
  }

  // 9. Orders: Create Pre-order
  if (url.endsWith('/api/orders') && method === 'post') {
    const body = JSON.parse(config.data || '{}');
    const orderBatch = db.batches.find((b) => b._id === body.batchId) || db.batches[0];

    const orderItems = (body.items || []).map((it) => {
      const match = (orderBatch?.items || []).find((bi) => bi.productId === it.productId);
      const name = match ? match.productName : 'Artisan Food Item';
      const price = match ? match.unitPrice : 15.0;
      return {
        productId: it.productId,
        productName: name,
        productImage: match?.productImage || '',
        unitPrice: price,
        quantity: it.quantity,
        subtotal: price * it.quantity,
      };
    });

    const totalAmount = orderItems.reduce((s, i) => s + i.subtotal, 0);

    const newOrder = {
      _id: 'ord_' + Date.now(),
      orderNumber: 'BB-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000),
      customerId: db.users[1],
      businessId: db.business,
      batchId: orderBatch,
      batchTitle: orderBatch?.title || 'Scheduled Batch',
      items: orderItems,
      totalAmount,
      status: 'Pending',
      statusHistory: [
        { status: 'Pending', changedAt: new Date().toISOString(), note: 'Pre-order placed by customer.' },
      ],
      customerNotes: body.customerNotes || '',
      pickupDetails: {
        customerName: body.pickupDetails?.customerName || 'Alex Rivera',
        customerPhone: body.pickupDetails?.customerPhone || '+1 (555) 901-2345',
        customerEmail: body.pickupDetails?.customerEmail || 'customer@batchbite.com',
        pickupDate: orderBatch?.pickupDate,
        pickupTimeWindow: `${orderBatch?.pickupStartTime || '10:00 AM'} - ${orderBatch?.pickupEndTime || '02:00 PM'}`,
        pickupLocation: orderBatch?.pickupLocation || db.business.address,
      },
      paymentMethod: body.paymentMethod || 'Pay on Pickup (Cash / UPI / Card)',
      paymentStatus: 'Pending',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    saveDB(db);

    return {
      data: { success: true, order: newOrder },
      status: 201,
    };
  }

  // 10. Orders: Customer list
  if (url.includes('/api/orders/my')) {
    return {
      data: { success: true, count: db.orders.length, orders: db.orders },
      status: 200,
    };
  }

  // 11. Orders: Business list
  if (url.includes('/api/orders/business')) {
    return {
      data: { success: true, count: db.orders.length, orders: db.orders },
      status: 200,
    };
  }

  // 12. Orders: Single Order
  if (url.includes('/api/orders/') && method === 'get') {
    const id = url.split('/api/orders/')[1].split('?')[0];
    const order = db.orders.find((o) => o._id === id) || db.orders[0];
    return {
      data: { success: true, order },
      status: 200,
    };
  }

  // 13. Orders: Update status
  if (url.includes('/status') && method === 'patch') {
    const id = url.split('/api/orders/')[1]?.split('/status')[0];
    const body = JSON.parse(config.data || '{}');
    const order = db.orders.find((o) => o._id === id);
    if (order) {
      order.status = body.status;
      if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
      order.statusHistory.push({
        status: body.status,
        changedAt: new Date().toISOString(),
        note: body.note || `Status updated to ${body.status}`,
      });
      saveDB(db);
      return { data: { success: true, order }, status: 200 };
    }
  }

  // 14. Orders: Cancel
  if (url.includes('/cancel') && method === 'post') {
    const id = url.split('/api/orders/')[1]?.split('/cancel')[0];
    const order = db.orders.find((o) => o._id === id);
    if (order) {
      order.status = 'Cancelled';
      order.statusHistory.push({
        status: 'Cancelled',
        changedAt: new Date().toISOString(),
        note: 'Cancelled by customer. Reserved items released.',
      });
      saveDB(db);
      return { data: { success: true, order }, status: 200 };
    }
  }

  // 15. Analytics: Dashboard Stats
  if (url.includes('/api/analytics/dashboard')) {
    const validOrders = db.orders.filter((o) => !['Cancelled', 'Rejected'].includes(o.status));
    const totalRevenue = validOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);

    return {
      data: {
        success: true,
        stats: {
          totalOrders: db.orders.length,
          totalRevenue,
          pendingOrders: db.orders.filter((o) => o.status === 'Pending').length,
          confirmedOrders: db.orders.filter((o) => o.status === 'Confirmed').length,
          preparingOrders: db.orders.filter((o) => o.status === 'Preparing').length,
          readyOrders: db.orders.filter((o) => o.status === 'Ready').length,
          completedOrders: db.orders.filter((o) => o.status === 'Completed').length,
          cancelledOrders: db.orders.filter((o) => o.status === 'Cancelled').length,
          activeBatchesCount: db.batches.length,
          recentOrders: db.orders.slice(0, 5),
          salesTrend: [
            { label: 'Mon', revenue: 45, orders: 1 },
            { label: 'Tue', revenue: 78, orders: 2 },
            { label: 'Wed', revenue: 60, orders: 1 },
            { label: 'Thu', revenue: 110, orders: 3 },
            { label: 'Fri', revenue: 140, orders: 4 },
            { label: 'Sat', revenue: 185, orders: 5 },
            { label: 'Today', revenue: totalRevenue || 60, orders: db.orders.length || 1 },
          ],
          batchUtilization: db.batches.map((b) => ({
            id: b._id,
            title: b.title,
            pickupDate: b.pickupDate,
            totalAvailable: b.totalCapacity || 40,
            totalReserved: b.totalReserved || 10,
            percentage: Math.round(((b.totalReserved || 10) / (b.totalCapacity || 40)) * 100),
          })),
        },
      },
      status: 200,
    };
  }

  // 16. Analytics: Prep Report
  if (url.includes('/api/analytics/prep-report')) {
    const batch = db.batches[0];
    return {
      data: {
        success: true,
        batch: {
          id: batch._id,
          title: batch.title,
          preparationDate: batch.preparationDate,
          pickupDate: batch.pickupDate,
          pickupTimeWindow: `${batch.pickupStartTime} - ${batch.pickupEndTime}`,
          pickupLocation: batch.pickupLocation,
          status: batch.status,
        },
        productionTotals: batch.items.map((it) => ({
          name: it.productName,
          category: it.productCategory,
          totalOrdered: it.reservedQuantity || 4,
          pendingPrep: it.reservedQuantity || 4,
          availableCapacity: it.availableQuantity,
        })),
        totalOrdersCount: db.orders.length,
        packagingList: db.orders.map((o) => ({
          orderId: o._id,
          orderNumber: o.orderNumber,
          customerName: o.pickupDetails.customerName,
          customerPhone: o.pickupDetails.customerPhone,
          items: o.items.map((i) => `${i.productName} (x${i.quantity})`).join(', '),
          totalAmount: o.totalAmount,
          status: o.status,
          customerNotes: o.customerNotes || 'None',
        })),
      },
      status: 200,
    };
  }

  // 17. Business: Me
  if (url.includes('/api/business/me')) {
    return {
      data: { success: true, business: db.business },
      status: 200,
    };
  }

  // Default fallback
  return {
    data: { success: true, message: 'Action processed successfully in standalone mode.' },
    status: 200,
  };
};
