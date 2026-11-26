const Business = require('../models/Business');
const Batch = require('../models/Batch');
const Product = require('../models/Product');

// @desc    Get logged in owner's business profile
// @route   GET /api/business/me
// @access  Private (Owner only)
exports.getMyBusiness = async (req, res, next) => {
  try {
    let business = await Business.findOne({ ownerId: req.user._id });
    if (!business) {
      business = await Business.create({
        ownerId: req.user._id,
        businessName: `${req.user.name}'s Kitchen`,
        contactNumber: req.user.phone || '123-456-7890',
        address: req.user.address || 'Local Home Kitchen',
      });
    }

    res.status(200).json({
      success: true,
      business,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged in owner's business profile
// @route   PUT /api/business/me
// @access  Private (Owner only)
exports.updateMyBusiness = async (req, res, next) => {
  try {
    const {
      businessName,
      tagline,
      description,
      category,
      contactNumber,
      email,
      address,
      pickupInstructions,
      bannerUrl,
      logoUrl,
      instagram,
      whatsapp,
    } = req.body;

    let business = await Business.findOne({ ownerId: req.user._id });
    if (!business) {
      business = new Business({ ownerId: req.user._id });
    }

    if (businessName) business.businessName = businessName;
    if (tagline !== undefined) business.tagline = tagline;
    if (description !== undefined) business.description = description;
    if (category) business.category = category;
    if (contactNumber) business.contactNumber = contactNumber;
    if (email !== undefined) business.email = email;
    if (address) business.address = address;
    if (pickupInstructions !== undefined) business.pickupInstructions = pickupInstructions;
    if (bannerUrl !== undefined) business.bannerUrl = bannerUrl;
    if (logoUrl !== undefined) business.logoUrl = logoUrl;
    if (instagram !== undefined) business.instagram = instagram;
    if (whatsapp !== undefined) business.whatsapp = whatsapp;

    await business.save();

    res.status(200).json({
      success: true,
      business,
      message: 'Business profile updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all public active businesses
// @route   GET /api/business/public
// @access  Public
exports.getPublicBusinesses = async (req, res, next) => {
  try {
    const businesses = await Business.find({ isActive: true }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: businesses.length,
      businesses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single public business with active batches & products
// @route   GET /api/business/public/:id
// @access  Public
exports.getPublicBusinessById = async (req, res, next) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found.',
      });
    }

    // Find active products
    const products = await Product.find({ businessId: business._id, isActive: true });

    // Find open and upcoming batches
    const batches = await Batch.find({
      businessId: business._id,
      status: { $in: ['Open', 'Upcoming'] },
      orderDeadline: { $gte: new Date() },
    }).sort({ orderDeadline: 1 });

    res.status(200).json({
      success: true,
      business,
      products,
      batches,
    });
  } catch (error) {
    next(error);
  }
};
