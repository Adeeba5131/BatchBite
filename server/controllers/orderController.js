const Order = require('../models/Order');
const Batch = require('../models/Batch');
const Business = require('../models/Business');

// Helper to generate unique order number
const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `BB-${dateStr}-${randomSuffix}`;
};

// @desc    Place a new pre-order for a batch
// @route   POST /api/orders
// @access  Private (Customer)
exports.createOrder = async (req, res, next) => {
  try {
    const { batchId, items, customerNotes, pickupDetails, paymentMethod } = req.body;

    if (!batchId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must specify a batch and at least one food item with quantity.',
      });
    }

    // 1. Fetch the batch
    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found.',
      });
    }

    // 2. Check Order Deadline Cutoff
    const now = new Date();
    if (now > batch.orderDeadline) {
      return res.status(400).json({
        success: false,
        message: `Pre-orders for this batch closed on ${new Date(batch.orderDeadline).toLocaleString()}. Orders are no longer accepted.`,
      });
    }

    // Check Batch Status
    if (['Closed', 'Cancelled', 'Completed'].includes(batch.status)) {
      return res.status(400).json({
        success: false,
        message: `This batch is currently ${batch.status.toLowerCase()} and cannot accept orders.`,
      });
    }

    // 3. Verify stock and calculate price strictly on server
    const orderItems = [];
    let calculatedTotal = 0;

    for (const requestedItem of items) {
      const quantity = parseInt(requestedItem.quantity, 10);
      if (isNaN(quantity) || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be a positive integer.',
        });
      }

      // Find item in batch
      const batchItem = batch.items.find(
        (bi) => bi.productId.toString() === requestedItem.productId.toString()
      );

      if (!batchItem) {
        return res.status(400).json({
          success: false,
          message: `Item ${requestedItem.productId} is not part of this batch menu.`,
        });
      }

      const remaining = batchItem.availableQuantity - batchItem.reservedQuantity;
      if (quantity > remaining) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${batchItem.productName}". Only ${remaining} remaining (you requested ${quantity}).`,
        });
      }

      // Calculate snapshot price and subtotal
      const unitPrice = Number(batchItem.unitPrice);
      const subtotal = Math.round(unitPrice * quantity * 100) / 100;
      calculatedTotal += subtotal;

      orderItems.push({
        productId: batchItem.productId,
        productName: batchItem.productName,
        productImage: batchItem.productImage || '',
        unitPrice: unitPrice,
        quantity: quantity,
        subtotal: subtotal,
      });
    }

    // 4. Reserve stock atomically on the batch to prevent race condition overselling
    for (const oi of orderItems) {
      const updateResult = await Batch.updateOne(
        {
          _id: batch._id,
          'items.productId': oi.productId,
          'items.availableQuantity': { $gte: 0 },
        },
        {
          $inc: { 'items.$.reservedQuantity': oi.quantity },
        }
      );

      if (updateResult.modifiedCount === 0) {
        // Rollback any previously incremented items
        for (const rollbackItem of orderItems) {
          if (rollbackItem.productId.toString() === oi.productId.toString()) break;
          await Batch.updateOne(
            { _id: batch._id, 'items.productId': rollbackItem.productId },
            { $inc: { 'items.$.reservedQuantity': -rollbackItem.quantity } }
          );
        }
        return res.status(409).json({
          success: false,
          message: `Unable to reserve ${oi.productName}. Items were just claimed by another customer. Please try again.`,
        });
      }
    }

    // 5. Construct Order
    const orderNumber = generateOrderNumber();
    const finalPickupDetails = {
      customerName: (pickupDetails && pickupDetails.customerName) || req.user.name,
      customerPhone: (pickupDetails && pickupDetails.customerPhone) || req.user.phone || 'N/A',
      customerEmail: (pickupDetails && pickupDetails.customerEmail) || req.user.email,
      pickupDate: batch.pickupDate,
      pickupTimeWindow: `${batch.pickupStartTime} - ${batch.pickupEndTime}`,
      pickupLocation: batch.pickupLocation,
    };

    const order = await Order.create({
      orderNumber,
      customerId: req.user._id,
      businessId: batch.businessId,
      batchId: batch._id,
      batchTitle: batch.title,
      items: orderItems,
      totalAmount: Math.round(calculatedTotal * 100) / 100,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          changedAt: new Date(),
          note: 'Pre-order placed successfully by customer.',
        },
      ],
      customerNotes: customerNotes || '',
      pickupDetails: finalPickupDetails,
      paymentMethod: paymentMethod || 'Pay on Pickup (Cash / UPI / Card)',
      paymentStatus: 'Pending',
    });

    res.status(201).json({
      success: true,
      order,
      message: 'Pre-order placed successfully! Check your order confirmation.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current customer's orders
// @route   GET /api/orders/my
// @access  Private (Customer)
exports.getMyOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { customerId: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('businessId', 'businessName category contactNumber address pickupInstructions bannerUrl')
      .populate('batchId', 'title orderDeadline preparationDate pickupDate pickupStartTime pickupEndTime pickupLocation')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get business orders for owner
// @route   GET /api/orders/business
// @access  Private (Owner only)
exports.getBusinessOrders = async (req, res, next) => {
  try {
    const business = await Business.findOne({ ownerId: req.user._id });
    if (!business) {
      return res.status(200).json({ success: true, count: 0, orders: [] });
    }

    const { status, batchId, search, date } = req.query;
    const query = { businessId: business._id };

    if (status && status !== 'All') {
      query.status = status;
    }
    if (batchId && batchId !== 'All') {
      query.batchId = batchId;
    }
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'pickupDetails.customerName': { $regex: search, $options: 'i' } },
        { 'pickupDetails.customerPhone': { $regex: search, $options: 'i' } },
      ];
    }
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: startOfDay, $lte: endOfDay };
    }

    const orders = await Order.find(query)
      .populate('customerId', 'name email phone')
      .populate('batchId', 'title preparationDate pickupDate orderDeadline')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private (Customer or Owner)
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId', 'name email phone')
      .populate('businessId', 'businessName category contactNumber email address pickupInstructions logoUrl bannerUrl')
      .populate('batchId', 'title preparationDate pickupDate orderDeadline pickupStartTime pickupEndTime pickupLocation');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Role check: Customer can only view their own; Owner can only view their business orders
    const isCustomer = order.customerId._id.toString() === req.user._id.toString();
    const isOwner = req.user.role === 'owner' || req.user.role === 'admin';

    if (!isCustomer && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view this order.',
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Owner action)
// @route   PATCH /api/orders/:id/status
// @access  Private (Owner only)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, paymentStatus } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled', 'Rejected'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowed.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const business = await Business.findOne({ ownerId: req.user._id });
    if (!business || order.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the business for this order.',
      });
    }

    const prevStatus = order.status;
    order.status = status;

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    // Append to status history
    order.statusHistory.push({
      status,
      changedAt: new Date(),
      note: note || `Status updated from ${prevStatus} to ${status} by owner.`,
    });

    // If changing to Cancelled or Rejected from an active status, restore reserved quantity in batch!
    if (['Cancelled', 'Rejected'].includes(status) && !['Cancelled', 'Rejected'].includes(prevStatus)) {
      order.cancelledBy = 'owner';
      order.cancellationReason = note || `Order ${status.toLowerCase()} by business owner.`;

      // Return reserved capacity
      for (const item of order.items) {
        await Batch.updateOne(
          { _id: order.batchId, 'items.productId': item.productId },
          { $inc: { 'items.$.reservedQuantity': -item.quantity } }
        );
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      order,
      message: `Order #${order.orderNumber} updated to ${status}.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order by customer (Only if eligible)
// @route   POST /api/orders/:id/cancel
// @access  Private (Customer only)
exports.cancelCustomerOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Verify customer owns this order
    if (order.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only cancel your own orders.',
      });
    }

    // Check cancellation eligibility
    if (!['Pending', 'Confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because it is already "${order.status}". Cancellation is only permitted while status is Pending or Confirmed.`,
      });
    }

    // Check batch deadline
    const batch = await Batch.findById(order.batchId);
    if (batch && new Date() > batch.orderDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Order deadline has passed. The kitchen has begun ingredient prep and cancellations are closed.',
      });
    }

    const prevStatus = order.status;
    order.status = 'Cancelled';
    order.cancelledBy = 'customer';
    order.cancellationReason = reason || 'Customer requested cancellation.';
    order.statusHistory.push({
      status: 'Cancelled',
      changedAt: new Date(),
      note: `Cancelled by customer. Reason: ${reason || 'Change of mind.'}`,
    });

    // Release reserved capacity back to batch atomically
    if (batch) {
      for (const item of order.items) {
        await Batch.updateOne(
          { _id: order.batchId, 'items.productId': item.productId },
          { $inc: { 'items.$.reservedQuantity': -item.quantity } }
        );
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      order,
      message: 'Your order has been cancelled and any reserved items have been released.',
    });
  } catch (error) {
    next(error);
  }
};
