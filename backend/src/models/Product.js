import mongoose from 'mongoose';
import crypto from 'crypto';

export const PRODUCT_CATEGORIES = Object.freeze([
  { label: 'Women', slug: 'women' },
  { label: 'Men', slug: 'men' },
  { label: 'Ethnic Wear', slug: 'ethnic-wear' },
  { label: 'Western Wear', slug: 'western-wear' },
  { label: 'Occasion Wear', slug: 'occasion-wear' },
  { label: 'Accessories', slug: 'accessories' },
]);

export const PRODUCT_GENDERS = Object.freeze(['Women', 'Men', 'Unisex']);
export const PRODUCT_SIZES = Object.freeze(['XS', 'S', 'M', 'L', 'XL', 'Free Size', 'One Size']);
export const PRODUCT_CONDITIONS = Object.freeze(['Mint', 'Like New', 'Gently Used']);
export const PRODUCT_OCCASIONS = Object.freeze([
  { label: 'Wedding', slug: 'wedding' },
  { label: 'Cocktail', slug: 'cocktail' },
  { label: 'Festive', slug: 'festive' },
  { label: 'Formal', slug: 'formal' },
  { label: 'Casual', slug: 'casual' },
]);

export const LISTING_STATUSES = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  UNAVAILABLE: 'unavailable',
  ARCHIVED: 'archived',
});

export const APPROVAL_STATUSES = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

export const MAJOR_EDIT_FIELDS = Object.freeze([
  'title',
  'description',
  'category',
  'categorySlug',
  'gender',
  'brand',
  'size',
  'condition',
  'pricePerDay',
  'securityDeposit',
  'deliveryCharge',
  'deliveryDetails',
  'occasion',
  'occasionSlug',
  'images',
]);

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const bookedRangeSchema = new mongoose.Schema(
  {
    start: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    end: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  { _id: false }
);

const proposedRevisionDataSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, minlength: 4, maxlength: 140 },
    category: { type: String, trim: true },
    categorySlug: { type: String, trim: true },
    gender: { type: String, enum: PRODUCT_GENDERS },
    brand: { type: String, trim: true, maxlength: 80 },
    size: { type: String, enum: PRODUCT_SIZES },
    condition: { type: String, enum: PRODUCT_CONDITIONS },
    description: { type: String, trim: true, minlength: 15, maxlength: 2000 },
    pricePerDay: { type: Number, min: 1 },
    securityDeposit: { type: Number, min: 0 },
    deliveryCharge: { type: Number, min: 0 },
    deliveryDetails: { type: String, trim: true, maxlength: 300 },
    occasion: { type: String, trim: true },
    occasionSlug: { type: String, trim: true },
    images: { type: [productImageSchema], default: undefined },
  },
  { _id: false }
);

const pendingRevisionSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'rejected', null],
      default: null,
    },
    proposedData: {
      type: proposedRevisionDataSchema,
      default: null,
    },
    submittedAt: { type: Date, default: null },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    adminRemarks: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Clothing title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    categorySlug: {
      type: String,
      required: true,
      enum: PRODUCT_CATEGORIES.map((c) => c.slug),
      index: true,
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: PRODUCT_GENDERS,
      index: true,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      enum: PRODUCT_SIZES,
      index: true,
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: PRODUCT_CONDITIONS,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [15, 'Description must be at least 15 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Rental price per day is required'],
      min: [1, 'Rental price per day must be greater than 0'],
      index: true,
    },
    securityDeposit: {
      type: Number,
      required: [true, 'Refundable security deposit is required'],
      min: [0, 'Security deposit cannot be negative'],
    },
    deliveryCharge: {
      type: Number,
      min: [0, 'Delivery charge cannot be negative'],
      default: 0,
    },
    deliveryDetails: {
      type: String,
      trim: true,
      maxlength: 300,
      default: 'Pan-India courier / local pickup available',
    },
    occasion: {
      type: String,
      required: [true, 'Occasion is required'],
      trim: true,
    },
    occasionSlug: {
      type: String,
      required: true,
      enum: PRODUCT_OCCASIONS.map((o) => o.slug),
      index: true,
    },
    images: {
      type: [productImageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 5,
        message: 'Between 1 and 5 product images are required.',
      },
    },
    available: {
      type: Boolean,
      default: true,
      index: true,
    },
    bookedRanges: {
      type: [bookedRangeSchema],
      default: [],
    },
    listingStatus: {
      type: String,
      enum: Object.values(LISTING_STATUSES),
      default: LISTING_STATUSES.PENDING,
      index: true,
    },
    approvalStatus: {
      type: String,
      enum: Object.values(APPROVAL_STATUSES),
      default: APPROVAL_STATUSES.PENDING,
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    hasPendingRevision: {
      type: Boolean,
      default: false,
      index: true,
    },
    pendingRevision: {
      type: pendingRevisionSchema,
      default: () => ({ status: null, proposedData: null }),
    },
    popularityScore: {
      type: Number,
      default: 50,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ approvalStatus: 1, listingStatus: 1, available: 1, createdAt: -1 });
productSchema.index({ title: 'text', description: 'text', brand: 'text', category: 'text' });

productSchema.pre('validate', function generateSlug(next) {
  if (!this.slug && this.title) {
    const base = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60);
    const suffix = crypto.randomBytes(3).toString('hex');
    this.slug = `${base || 'outfit'}-${suffix}`;
  }
  return next();
});

export function resolveCategoryBySlug(slug) {
  return PRODUCT_CATEGORIES.find((c) => c.slug === slug) || null;
}

export function resolveOccasionBySlug(slug) {
  return PRODUCT_OCCASIONS.find((o) => o.slug === slug) || null;
}

productSchema.methods.toPublicObject = function toPublicObject() {
  const ownerDoc = this.owner && typeof this.owner === 'object' ? this.owner : null;
  const ownerName = ownerDoc?.name
    ? `${ownerDoc.name.split(' ')[0]} ${ownerDoc.name.split(' ')[1]?.[0] ? `${ownerDoc.name.split(' ')[1][0]}.` : ''}`.trim()
    : 'Wardrobe Owner';

  return {
    id: this._id.toString(),
    slug: this.slug,
    name: this.title,
    title: this.title,
    brand: this.brand,
    category: this.category,
    categorySlug: this.categorySlug,
    gender: this.gender,
    size: this.size,
    condition: this.condition,
    occasion: this.occasion,
    occasionSlug: this.occasionSlug,
    description: this.description,
    pricePerDay: this.pricePerDay,
    securityDeposit: this.securityDeposit,
    deliveryCharge: this.deliveryCharge,
    deliveryDetails: this.deliveryDetails,
    available: this.available && this.listingStatus === LISTING_STATUSES.APPROVED,
    bookedRanges: this.bookedRanges || [],
    image: this.images?.[0]?.url || '',
    images: (this.images || []).map((img) => img.url),
    ownerName,
    owner: ownerDoc
      ? {
          id: ownerDoc._id?.toString(),
          name: ownerName,
          city: ownerDoc.address?.city || 'India',
        }
      : null,
    popularityScore: this.popularityScore,
    createdAt: this.createdAt,
  };
};

const Product = mongoose.model('Product', productSchema);
export default Product;
