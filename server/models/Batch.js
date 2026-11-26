const mongoose = require('mongoose');

const batchItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  productCategory: {
    type: String,
    default: 'General',
  },
  productImage: {
    type: String,
    default: '',
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  availableQuantity: {
    type: Number,
    required: true,
    min: 1,
  },
  reservedQuantity: {
    type: Number,
    default: 0,
    min: 0,
  },
});

// Virtual for remainingQuantity
batchItemSchema.virtual('remainingQuantity').get(function () {
  return Math.max(0, this.availableQuantity - this.reservedQuantity);
});

batchItemSchema.set('toJSON', { virtuals: true });
batchItemSchema.set('toObject', { virtuals: true });

const batchSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Batch title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    orderDeadline: {
      type: Date,
      required: [true, 'Order deadline cutoff is required'],
    },
    preparationDate: {
      type: Date,
      required: [true, 'Preparation date is required'],
    },
    pickupDate: {
      type: Date,
      required: [true, 'Pickup date is required'],
    },
    pickupStartTime: {
      type: String,
      default: '12:00 PM',
      trim: true,
    },
    pickupEndTime: {
      type: String,
      default: '06:00 PM',
      trim: true,
    },
    pickupLocation: {
      type: String,
      required: [true, 'Pickup location details are required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Open', 'Closed', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
      default: 'Open',
    },
    items: [batchItemSchema],
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Method to compute dynamic status based on deadline and quantities
batchSchema.methods.getComputedStatus = function () {
  if (['Completed', 'Cancelled', 'Preparing', 'Ready'].includes(this.status)) {
    return this.status;
  }
  const now = new Date();
  if (now > this.orderDeadline) {
    return 'Closed';
  }
  // Check if all items are sold out
  const allSoldOut = this.items.length > 0 && this.items.every(
    (item) => item.reservedQuantity >= item.availableQuantity
  );
  if (allSoldOut) {
    return 'Closed';
  }
  return this.status;
};

module.exports = mongoose.model('Batch', batchSchema);
