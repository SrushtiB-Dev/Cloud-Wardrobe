import mongoose from 'mongoose';

export const RENTAL_STATUSES = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  CONFIRMED: 'confirmed',
  ACTIVE: 'active',
  COMPLETED: 'completed',
});

export const DATE_RESERVING_STATUSES = Object.freeze([
  RENTAL_STATUSES.ACCEPTED,
  RENTAL_STATUSES.CONFIRMED,
  RENTAL_STATUSES.ACTIVE,
]);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(RENTAL_STATUSES),
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['renter', 'owner', 'admin', 'system'],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const rentalSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    renter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    startDateStr: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    endDateStr: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
      max: 30,
    },
    // Immutable financial snapshots captured at request creation
    pricePerDaySnapshot: {
      type: Number,
      required: true,
      min: 1,
    },
    rentalChargesSnapshot: {
      type: Number,
      required: true,
      min: 1,
    },
    securityDepositSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryChargeSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },
    totalEstimatedPayableSnapshot: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: Object.values(RENTAL_STATUSES),
      default: RENTAL_STATUSES.PENDING,
      index: true,
    },
    renterNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    ownerResponse: {
      decision: {
        type: String,
        enum: ['accepted', 'rejected', null],
        default: null,
      },
      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
      },
      respondedAt: {
        type: Date,
        default: null,
      },
    },
    cancellation: {
      cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      cancelledByRole: {
        type: String,
        enum: ['renter', 'owner', 'admin', null],
        default: null,
      },
      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
      },
      cancelledAt: {
        type: Date,
        default: null,
      },
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

rentalSchema.index({ product: 1, status: 1, startDate: 1, endDate: 1 });
rentalSchema.index({ renter: 1, status: 1, createdAt: -1 });
rentalSchema.index({ owner: 1, status: 1, createdAt: -1 });

const Rental = mongoose.model('Rental', rentalSchema);
export default Rental;
