const Batch = require('../models/Batch');
const Product = require('../models/Product');
const Business = require('../models/Business');
const Order = require('../models/Order');

// Helper to get owner's business
const getOwnerBusiness = async (userId) => {
  let business = await Business.findOne({ ownerId: userId });
  if (!business) {
    business = await Business.create({
      ownerId: userId,
      businessName: 'My Kitchen',
      contactNumber: '123-456-7890',
      address: 'Local Home Kitchen',
    });
  }
  return business;
};

// @desc    Create a new batch
// @route   POST /api/batches
// @access  Private (Owner only)
exports.createBatch = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);

    const {
      title,
      description,
      orderDeadline,
      preparationDate,
      pickupDate,
      pickupStartTime,
      pickupEndTime,
      pickupLocation,
      items,
      notes,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'A batch must include at least one food product with available quantity.',
      });
    }

    // Validate deadline < preparationDate / pickupDate
    const deadlineDate = new Date(orderDeadline);
    const prepDate = new Date(preparationDate);
    const pickDate = new Date(pickupDate);

    if (deadlineDate > prepDate) {
      return res.status(400).json({
        success: false,
        message: 'Order deadline must be before or on the preparation date.',
      });
    }

    if (prepDate > pickDate) {
      return res.status(400).json({
        success: false,
        message: 'Preparation date must be before or on the pickup date.',
      });
    }

    // Process and snapshot product items
    const processedItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product with ID ${item.productId} was not found.`,
        });
      }
      processedItems.push({
        productId: product._id,
        productName: product.name,
        productCategory: product.category,
        productImage: product.imageUrl || '',
        unitPrice: item.unitPrice ? Number(item.unitPrice) : product.price,
        availableQuantity: Number(item.availableQuantity),
        reservedQuantity: 0,
      });
    }

    const batch = await Batch.create({
      businessId: business._id,
      title,
      description: description || '',
      orderDeadline: deadlineDate,
      preparationDate: prepDate,
      pickupDate: pickDate,
      pickupStartTime: pickupStartTime || '12:00 PM',
      pickupEndTime: pickupEndTime || '06:00 PM',
      pickupLocation: pickupLocation || business.address,
      items: processedItems,
      notes: notes || '',
      status: 'Open',
    });

    res.status(201).json({
      success: true,
      batch,
      message: 'Batch published successfully! Customers can now pre-order.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get owner's batches
// @route   GET /api/batches/owner
// @access  Private (Owner only)
exports.getMyBatches = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const { status, search } = req.query;

    const query = { businessId: business._id };
    if (status && status !== 'All') {
      query.status = status;
    }
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const batches = await Batch.find(query).sort({ orderDeadline: -1 });

    // Compute status and remaining quantities for each batch
    const formattedBatches = batches.map((b) => {
      const bObj = b.toObject();
      bObj.computedStatus = b.getComputedStatus();
      bObj.totalCapacity = b.items.reduce((acc, it) => acc + it.availableQuantity, 0);
      bObj.totalReserved = b.items.reduce((acc, it) => acc + it.reservedQuantity, 0);
      bObj.totalRemaining = Math.max(0, bObj.totalCapacity - bObj.totalReserved);
      return bObj;
    });

    res.status(200).json({
      success: true,
      count: formattedBatches.length,
      batches: formattedBatches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public open batches for customers
// @route   GET /api/batches/public
// @access  Public
exports.getPublicBatches = async (req, res, next) => {
  try {
    const { businessId, search } = req.query;
    const now = new Date();

    const query = {
      status: { $in: ['Open', 'Upcoming'] },
      orderDeadline: { $gt: now },
    };

    if (businessId) {
      query.businessId = businessId;
    }
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const batches = await Batch.find(query)
      .populate('businessId', 'businessName category address contactNumber pickupInstructions')
      .sort({ orderDeadline: 1 });

    // Include remainingQuantity and computed stats
    const formattedBatches = batches.map((b) => {
      const bObj = b.toObject();
      bObj.computedStatus = b.getComputedStatus();
      bObj.items = bObj.items.map((it) => ({
        ...it,
        remainingQuantity: Math.max(0, it.availableQuantity - it.reservedQuantity),
      }));
      return bObj;
    });

    res.status(200).json({
      success: true,
      count: formattedBatches.length,
      batches: formattedBatches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single batch by ID
// @route   GET /api/batches/:id
// @access  Public
exports.getBatchById = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.id).populate(
      'businessId',
      'businessName category address contactNumber pickupInstructions bannerUrl logoUrl'
    );

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found.',
      });
    }

    const bObj = batch.toObject();
    bObj.computedStatus = batch.getComputedStatus();
    bObj.items = bObj.items.map((it) => ({
      ...it,
      remainingQuantity: Math.max(0, it.availableQuantity - it.reservedQuantity),
    }));

    res.status(200).json({
      success: true,
      batch: bObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a batch
// @route   PUT /api/batches/:id
// @access  Private (Owner only)
exports.updateBatch = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    let batch = await Batch.findById(req.params.id);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found.',
      });
    }

    if (batch.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this batch.',
      });
    }

    const {
      title,
      description,
      orderDeadline,
      preparationDate,
      pickupDate,
      pickupStartTime,
      pickupEndTime,
      pickupLocation,
      status,
      notes,
    } = req.body;

    if (title) batch.title = title;
    if (description !== undefined) batch.description = description;
    if (orderDeadline) batch.orderDeadline = new Date(orderDeadline);
    if (preparationDate) batch.preparationDate = new Date(preparationDate);
    if (pickupDate) batch.pickupDate = new Date(pickupDate);
    if (pickupStartTime) batch.pickupStartTime = pickupStartTime;
    if (pickupEndTime) batch.pickupEndTime = pickupEndTime;
    if (pickupLocation) batch.pickupLocation = pickupLocation;
    if (status) batch.status = status;
    if (notes !== undefined) batch.notes = notes;

    await batch.save();

    res.status(200).json({
      success: true,
      batch,
      message: 'Batch details updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update batch status
// @route   PATCH /api/batches/:id/status
// @access  Private (Owner only)
exports.updateBatchStatus = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const { status } = req.body;

    const allowed = ['Upcoming', 'Open', 'Closed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found.',
      });
    }

    if (batch.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this batch.',
      });
    }

    batch.status = status;
    await batch.save();

    res.status(200).json({
      success: true,
      status: batch.status,
      message: `Batch status changed to ${status}.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a batch
// @route   DELETE /api/batches/:id
// @access  Private (Owner only)
exports.deleteBatch = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const batch = await Batch.findById(req.params.id);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found.',
      });
    }

    if (batch.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this batch.',
      });
    }

    // Check if active orders exist for this batch
    const orderCount = await Order.countDocuments({
      batchId: batch._id,
      status: { $in: ['Pending', 'Confirmed', 'Preparing', 'Ready'] },
    });

    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete batch: ${orderCount} active order(s) exist. Cancel the orders first or mark batch as Cancelled.`,
      });
    }

    await Batch.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Batch deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
