const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Business = require('../models/Business');

// Helper to sign JWT
const signToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'batchbite_super_secret_jwt_key_2026_secure',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Register a new user (Customer or Owner)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, address, businessName, businessCategory, businessAddress } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const assignedRole = role === 'owner' ? 'owner' : 'customer';

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      phone: phone || '',
      address: address || '',
    });

    let business = null;
    // If owner, create initial business profile
    if (assignedRole === 'owner') {
      business = await Business.create({
        ownerId: user._id,
        businessName: businessName || `${user.name}'s Kitchen`,
        category: businessCategory || 'Bakery & Pastries',
        contactNumber: phone || '123-456-7890',
        email: email,
        address: businessAddress || address || 'Home Kitchen Studio',
        tagline: 'Freshly baked and handcrafted with love',
        description: 'Artisan home-cooked batches prepared fresh for pre-order pickups.',
      });
    }

    const token = signToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
      business: business ? { id: business._id, businessName: business.businessName } : null,
      message: 'Registration successful! Welcome to BatchBite.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Find user and include password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    let business = null;
    if (user.role === 'owner') {
      business = await Business.findOne({ ownerId: user._id });
      // If owner doesn't have a business profile yet, create one
      if (!business) {
        business = await Business.create({
          ownerId: user._id,
          businessName: `${user.name}'s Kitchen`,
          contactNumber: user.phone || '999-999-9999',
          address: user.address || 'Home Kitchen',
        });
      }
    }

    const token = signToken(user._id, user.role);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
      business: business ? { id: business._id, businessName: business.businessName } : null,
      message: 'Login successful.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user & business profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let business = null;
    if (user.role === 'owner') {
      business = await Business.findOne({ ownerId: user._id });
    }

    res.status(200).json({
      success: true,
      user,
      business,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, avatar } = req.body;
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.status(200).json({
      success: true,
      user,
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
