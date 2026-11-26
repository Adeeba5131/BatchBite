const Order = require('../models/Order');
const Batch = require('../models/Batch');
const Business = require('../models/Business');

// Helper to get owner's business
const getOwnerBusiness = async (userId) => {
  return await Business.findOne({ ownerId: userId });
};

// @desc    Get dashboard metrics for owner
// @route   GET /api/analytics/dashboard
// @access  Private (Owner only)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    if (!business) {
      return res.status(200).json({
        success: true,
        stats: {
          totalOrders: 0,
          totalRevenue: 0,
          pendingOrders: 0,
          completedOrders: 0,
          activeBatches: 0,
          recentOrders: [],
          salesTrend: [],
        },
      });
    }

    const businessId = business._id;

    // Total orders
    const totalOrders = await Order.countDocuments({ businessId });

    // Orders by status
    const pendingOrders = await Order.countDocuments({ businessId, status: 'Pending' });
    const confirmedOrders = await Order.countDocuments({ businessId, status: 'Confirmed' });
    const preparingOrders = await Order.countDocuments({ businessId, status: 'Preparing' });
    const readyOrders = await Order.countDocuments({ businessId, status: 'Ready' });
    const completedOrders = await Order.countDocuments({ businessId, status: 'Completed' });
    const cancelledOrders = await Order.countDocuments({ businessId, status: { $in: ['Cancelled', 'Rejected'] } });

    // Total Revenue (only confirmed, preparing, ready, completed)
    const validOrders = await Order.find({
      businessId,
      status: { $in: ['Confirmed', 'Preparing', 'Ready', 'Completed'] },
    }).select('totalAmount createdAt');

    const totalRevenue = validOrders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0);

    // Active Batches
    const activeBatchesCount = await Batch.countDocuments({
      businessId,
      status: { $in: ['Open', 'Upcoming', 'Preparing', 'Ready'] },
    });

    // Recent 6 orders
    const recentOrders = await Order.find({ businessId })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('customerId', 'name email phone');

    // 7-day sales breakdown
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      const dayRevenue = validOrders
        .filter((o) => new Date(o.createdAt).toISOString().slice(0, 10) === dateStr)
        .reduce((sum, o) => sum + o.totalAmount, 0);

      const dayOrders = validOrders.filter(
        (o) => new Date(o.createdAt).toISOString().slice(0, 10) === dateStr
      ).length;

      last7Days.push({ date: dateStr, label, revenue: Math.round(dayRevenue * 100) / 100, orders: dayOrders });
    }

    // Active batches with stock utilization
    const activeBatches = await Batch.find({
      businessId,
      status: { $in: ['Open', 'Upcoming', 'Preparing', 'Ready'] },
    }).limit(4);

    const batchUtilization = activeBatches.map((b) => {
      const totalAvailable = b.items.reduce((s, it) => s + it.availableQuantity, 0);
      const totalReserved = b.items.reduce((s, it) => s + it.reservedQuantity, 0);
      const percentage = totalAvailable > 0 ? Math.round((totalReserved / totalAvailable) * 100) : 0;
      return {
        id: b._id,
        title: b.title,
        orderDeadline: b.orderDeadline,
        pickupDate: b.pickupDate,
        totalAvailable,
        totalReserved,
        percentage,
        status: b.status,
      };
    });

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingOrders,
        confirmedOrders,
        preparingOrders,
        readyOrders,
        completedOrders,
        cancelledOrders,
        activeBatchesCount,
        recentOrders,
        salesTrend: last7Days,
        batchUtilization,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get preparation and packaging sheet for a specific batch
// @route   GET /api/analytics/prep-report/:batchId
// @access  Private (Owner only)
exports.getBatchPrepReport = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const { batchId } = req.params;

    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found.' });
    }

    if (batch.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden.' });
    }

    // Fetch all active orders for this batch (Confirmed, Preparing, Ready, Completed, Pending)
    const orders = await Order.find({
      batchId: batch._id,
      status: { $in: ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed'] },
    }).sort({ createdAt: 1 });

    // Aggregate production counts by product
    const productSummary = {};
    batch.items.forEach((item) => {
      productSummary[item.productId.toString()] = {
        productId: item.productId,
        name: item.productName,
        category: item.productCategory,
        unitPrice: item.unitPrice,
        availableCapacity: item.availableQuantity,
        totalOrdered: 0,
        pendingPrep: 0,
      };
    });

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const pId = item.productId.toString();
        if (productSummary[pId]) {
          productSummary[pId].totalOrdered += item.quantity;
          if (['Pending', 'Confirmed', 'Preparing'].includes(order.status)) {
            productSummary[pId].pendingPrep += item.quantity;
          }
        }
      });
    });

    // Packaging checklist
    const packagingList = orders.map((ord) => ({
      orderId: ord._id,
      orderNumber: ord.orderNumber,
      customerName: ord.pickupDetails.customerName,
      customerPhone: ord.pickupDetails.customerPhone,
      items: ord.items.map((i) => `${i.productName} (x${i.quantity})`).join(', '),
      totalAmount: ord.totalAmount,
      status: ord.status,
      customerNotes: ord.customerNotes || 'None',
      paymentStatus: ord.paymentStatus,
    }));

    res.status(200).json({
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
      productionTotals: Object.values(productSummary),
      totalOrdersCount: orders.length,
      packagingList,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export orders for a batch as CSV
// @route   GET /api/analytics/export-csv/:batchId
// @access  Private (Owner only)
exports.exportBatchOrdersCSV = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const { batchId } = req.params;

    const batch = await Batch.findById(batchId);
    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found.' });
    }

    if (batch.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden.' });
    }

    const orders = await Order.find({ batchId: batch._id }).sort({ createdAt: 1 });

    // Build CSV
    const headers = [
      'Order Number',
      'Order Date',
      'Customer Name',
      'Customer Phone',
      'Customer Email',
      'Items',
      'Total Amount',
      'Status',
      'Payment Status',
      'Customer Notes',
    ];

    const rows = orders.map((o) => {
      const itemsStr = o.items.map((i) => `${i.productName} [x${i.quantity}]`).join('; ');
      return [
        `"${o.orderNumber}"`,
        `"${new Date(o.createdAt).toLocaleDateString()}"`,
        `"${(o.pickupDetails && o.pickupDetails.customerName) || ''}"`,
        `"${(o.pickupDetails && o.pickupDetails.customerPhone) || ''}"`,
        `"${(o.pickupDetails && o.pickupDetails.customerEmail) || ''}"`,
        `"${itemsStr}"`,
        `"${o.totalAmount}"`,
        `"${o.status}"`,
        `"${o.paymentStatus}"`,
        `"${(o.customerNotes || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=batchbite-orders-${batch.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};
