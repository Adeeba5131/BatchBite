const Product = require('../models/Product');
const Business = require('../models/Business');

// Helper to get business for the current owner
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

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (Owner only)
exports.createProduct = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);

    const {
      name,
      description,
      category,
      price,
      unit,
      imageUrl,
      dietary,
      ingredients,
      allergens,
    } = req.body;

    const product = await Product.create({
      businessId: business._id,
      name,
      description: description || '',
      category: category || 'General',
      price: Number(price),
      unit: unit || 'portion',
      imageUrl: imageUrl || '',
      dietary: Array.isArray(dietary) ? dietary : (dietary ? dietary.split(',').map(s => s.trim()) : []),
      ingredients: Array.isArray(ingredients) ? ingredients : (ingredients ? ingredients.split(',').map(s => s.trim()) : []),
      allergens: Array.isArray(allergens) ? allergens : (allergens ? allergens.split(',').map(s => s.trim()) : []),
    });

    res.status(201).json({
      success: true,
      product,
      message: 'Product created successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get owner's products
// @route   GET /api/products/owner
// @access  Private (Owner only)
exports.getMyProducts = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);

    const { search, category, active } = req.query;
    const query = { businessId: business._id };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (active !== undefined && active !== 'All') {
      query.isActive = active === 'true';
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    // Distinct categories for filters
    const categories = await Product.distinct('category', { businessId: business._id });

    res.status(200).json({
      success: true,
      count: products.length,
      categories,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get public products
// @route   GET /api/products/public
// @access  Public
exports.getPublicProducts = async (req, res, next) => {
  try {
    const { businessId, search, category, dietary } = req.query;
    const query = { isActive: true };

    if (businessId) {
      query.businessId = businessId;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (dietary && dietary !== 'All') {
      query.dietary = dietary;
    }

    const products = await Product.find(query)
      .populate('businessId', 'businessName category address contactNumber')
      .sort({ createdAt: -1 });

    const categories = await Product.distinct('category', { isActive: true });

    res.status(200).json({
      success: true,
      count: products.length,
      categories,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('businessId', 'businessName category address contactNumber');
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private (Owner only)
exports.updateProduct = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Ensure owner owns this product
    if (product.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to modify this product.',
      });
    }

    const {
      name,
      description,
      category,
      price,
      unit,
      imageUrl,
      dietary,
      ingredients,
      allergens,
      isActive,
    } = req.body;

    if (name) product.name = name;
    if (description !== undefined) product.description = description;
    if (category) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (unit) product.unit = unit;
    if (imageUrl !== undefined) product.imageUrl = imageUrl;
    if (dietary !== undefined) {
      product.dietary = Array.isArray(dietary) ? dietary : dietary.split(',').map(s => s.trim());
    }
    if (ingredients !== undefined) {
      product.ingredients = Array.isArray(ingredients) ? ingredients : ingredients.split(',').map(s => s.trim());
    }
    if (allergens !== undefined) {
      product.allergens = Array.isArray(allergens) ? allergens : allergens.split(',').map(s => s.trim());
    }
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    await product.save();

    res.status(200).json({
      success: true,
      product,
      message: 'Product updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (Owner only)
exports.deleteProduct = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to delete this product.',
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle product active status
// @route   PATCH /api/products/:id/toggle-status
// @access  Private (Owner only)
exports.toggleProductStatus = async (req, res, next) => {
  try {
    const business = await getOwnerBusiness(req.user._id);
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.businessId.toString() !== business._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Not your product.',
      });
    }

    product.isActive = !product.isActive;
    await product.save();

    res.status(200).json({
      success: true,
      isActive: product.isActive,
      message: `Product is now ${product.isActive ? 'Active' : 'Deactivated'}.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload product image
// @route   POST /api/products/upload-image
// @access  Private (Owner only)
exports.uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image file to upload.',
      });
    }

    const relativeUrl = `/uploads/${req.file.filename}`;
    res.status(200).json({
      success: true,
      imageUrl: relativeUrl,
      message: 'Image uploaded successfully.',
    });
  } catch (error) {
    next(error);
  }
};
