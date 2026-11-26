const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Please provide your business name'],
      trim: true,
      maxlength: [100, 'Business name cannot exceed 100 characters'],
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: [
        'Bakery & Pastries',
        'Homestyle Meals & Tiffins',
        'Artisan Desserts',
        'Gourmet Snacks',
        'Beverages',
        'Healthy & Vegan',
        'Regional Specialties',
        'Other',
      ],
      default: 'Bakery & Pastries',
    },
    contactNumber: {
      type: String,
      required: [true, 'Please provide a business contact number'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: [true, 'Please provide kitchen/pickup location address'],
      trim: true,
    },
    pickupInstructions: {
      type: String,
      default: 'Pickup from front porch / reception. Contact owner on arrival.',
      trim: true,
    },
    bannerUrl: {
      type: String,
      default: '',
    },
    logoUrl: {
      type: String,
      default: '',
    },
    instagram: {
      type: String,
      trim: true,
      default: '',
    },
    whatsapp: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Business', businessSchema);
