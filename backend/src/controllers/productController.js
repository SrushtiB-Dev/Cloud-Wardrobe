import mongoose from 'mongoose';
import Product, {
  APPROVAL_STATUSES,
  LISTING_STATUSES,
  MAJOR_EDIT_FIELDS,
  resolveCategoryBySlug,
  resolveOccasionBySlug,
} from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { uploadListingImages, deleteCloudinaryImages } from '../services/cloudinaryService.js';

function normalizeImagesInput(images) {
  if (!Array.isArray(images)) return undefined;
  return images
    .map((img) => {
      if (typeof img === 'string') {
        return { url: img.trim(), publicId: '' };
      }
      return {
        url: String(img?.url || '').trim(),
        publicId: String(img?.publicId || '').trim(),
      };
    })
    .filter((img) => img.url.length > 0);
}

function buildMajorPayload(body) {
  const payload = {};

  if (body.title !== undefined) payload.title = String(body.title).trim();
  if (body.description !== undefined) payload.description = String(body.description).trim();
  if (body.gender !== undefined) payload.gender = body.gender;
  if (body.brand !== undefined) payload.brand = String(body.brand).trim();
  if (body.size !== undefined) payload.size = body.size;
  if (body.condition !== undefined) payload.condition = body.condition;
  if (body.pricePerDay !== undefined) payload.pricePerDay = Number(body.pricePerDay);
  if (body.securityDeposit !== undefined) payload.securityDeposit = Number(body.securityDeposit);
  if (body.deliveryCharge !== undefined) payload.deliveryCharge = Number(body.deliveryCharge);
  if (body.deliveryDetails !== undefined) payload.deliveryDetails = String(body.deliveryDetails).trim();

  if (body.categorySlug !== undefined) {
    const cat = resolveCategoryBySlug(body.categorySlug);
    if (!cat) throw new AppError('Invalid category.', 400);
    payload.categorySlug = cat.slug;
    payload.category = cat.label;
  }

  if (body.occasionSlug !== undefined) {
    const occ = resolveOccasionBySlug(body.occasionSlug);
    if (!occ) throw new AppError('Invalid occasion.', 400);
    payload.occasionSlug = occ.slug;
    payload.occasion = occ.label;
  }

  if (body.images !== undefined) {
    const normalized = normalizeImagesInput(body.images);
    if (!normalized || normalized.length === 0 || normalized.length > 5) {
      throw new AppError('Between 1 and 5 product images are required.', 400);
    }
    payload.images = normalized;
  }

  return payload;
}

function hasMajorChanges(majorPayload) {
  return Object.keys(majorPayload).some((key) => MAJOR_EDIT_FIELDS.includes(key));
}

function dateRangeOverlaps(bookedRanges, startDate, endDate) {
  const reqStart = new Date(`${startDate}T00:00:00Z`);
  const reqEnd = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(reqStart.getTime()) || Number.isNaN(reqEnd.getTime()) || reqEnd < reqStart) {
    return true;
  }
  return (bookedRanges || []).some((range) => {
    const bStart = new Date(`${range.start}T00:00:00Z`);
    const bEnd = new Date(`${range.end}T00:00:00Z`);
    return reqStart <= bEnd && reqEnd >= bStart;
  });
}

export async function uploadProductImages(req, res, next) {
  try {
    const images = await uploadListingImages(req.files);
    return res.status(200).json({
      success: true,
      message: 'Images uploaded successfully.',
      images,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createListing(req, res, next) {
  try {
    const major = buildMajorPayload(req.body);
    const available = req.body.available !== undefined ? Boolean(req.body.available) : true;

    const product = await Product.create({
      owner: req.user._id,
      ...major,
      available,
      listingStatus: LISTING_STATUSES.PENDING,
      approvalStatus: APPROVAL_STATUSES.PENDING,
    });

    return res.status(201).json({
      success: true,
      message: 'Listing submitted and is pending Admin approval.',
      listing: product,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyListings(req, res, next) {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {
      owner: req.user._id,
      listingStatus: { $ne: LISTING_STATUSES.ARCHIVED },
    };

    if (status && status !== 'all') {
      if (status === 'revision-pending') {
        query.hasPendingRevision = true;
      } else {
        query.listingStatus = status;
      }
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Product.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      listings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyListingById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findOne({ _id: id, owner: req.user._id });
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    return res.status(200).json({
      success: true,
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMyListing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findOne({ _id: id, owner: req.user._id });
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    const majorPayload = buildMajorPayload(req.body);
    const containsMajor = hasMajorChanges(majorPayload);

    // Minor fields (availability) can always update without re-approval
    if (req.body.available !== undefined) {
      listing.available = Boolean(req.body.available);
      if (listing.approvalStatus === APPROVAL_STATUSES.APPROVED) {
        listing.listingStatus = listing.available
          ? LISTING_STATUSES.APPROVED
          : LISTING_STATUSES.UNAVAILABLE;
      }
    }
    if (Array.isArray(req.body.bookedRanges)) {
      listing.bookedRanges = req.body.bookedRanges;
    }

    if (containsMajor) {
      if (listing.approvalStatus === APPROVAL_STATUSES.APPROVED) {
        if (listing.pendingRevision?.status === 'pending') {
          return next(
            new AppError(
              'A pending revision already exists for this listing. Wait for Admin review before submitting another major edit.',
              409
            )
          );
        }

        // Preserve live approved listing untouched; store proposed changes separately
        listing.hasPendingRevision = true;
        listing.pendingRevision = {
          status: 'pending',
          proposedData: majorPayload,
          submittedAt: new Date(),
          reviewedBy: null,
          reviewedAt: null,
          adminRemarks: '',
        };
        await listing.save();

        return res.status(200).json({
          success: true,
          revisionCreated: true,
          message:
            'Major changes submitted as a pending revision. Your approved listing remains live until Admin review.',
          listing,
        });
      }

      // Pending or Rejected listing: update directly & resubmit for approval
      Object.assign(listing, majorPayload);
      if (listing.approvalStatus === APPROVAL_STATUSES.REJECTED) {
        listing.approvalStatus = APPROVAL_STATUSES.PENDING;
        listing.listingStatus = LISTING_STATUSES.PENDING;
        listing.adminRemarks = '';
      }
    }

    await listing.save();
    return res.status(200).json({
      success: true,
      revisionCreated: false,
      message: 'Listing updated successfully.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitListingRevision(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findOne({ _id: id, owner: req.user._id });
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    if (listing.approvalStatus !== APPROVAL_STATUSES.APPROVED) {
      return next(
        new AppError('Only approved listings use the revision workflow. Edit the listing directly.', 400)
      );
    }

    if (listing.pendingRevision?.status === 'pending') {
      return next(
        new AppError(
          'A pending revision already exists for this listing. Wait for Admin review first.',
          409
        )
      );
    }

    const majorPayload = buildMajorPayload(req.body);
    if (!hasMajorChanges(majorPayload)) {
      return next(new AppError('Provide at least one major field to submit a revision.', 400));
    }

    listing.hasPendingRevision = true;
    listing.pendingRevision = {
      status: 'pending',
      proposedData: majorPayload,
      submittedAt: new Date(),
      reviewedBy: null,
      reviewedAt: null,
      adminRemarks: '',
    };

    await listing.save();
    return res.status(200).json({
      success: true,
      message: 'Revision submitted for Admin approval.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMyListingAvailability(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findOne({ _id: id, owner: req.user._id });
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    if (typeof req.body.available === 'boolean') {
      listing.available = req.body.available;
      if (listing.approvalStatus === APPROVAL_STATUSES.APPROVED) {
        listing.listingStatus = listing.available
          ? LISTING_STATUSES.APPROVED
          : LISTING_STATUSES.UNAVAILABLE;
      }
    }

    if (Array.isArray(req.body.bookedRanges)) {
      listing.bookedRanges = req.body.bookedRanges;
    }

    await listing.save();
    return res.status(200).json({
      success: true,
      message: 'Availability updated successfully.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function archiveMyListing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findOne({ _id: id, owner: req.user._id });
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    const publicIds = [
      ...(listing.images || []).map((i) => i.publicId),
      ...(listing.pendingRevision?.proposedData?.images || []).map((i) => i.publicId),
    ];

    listing.listingStatus = LISTING_STATUSES.ARCHIVED;
    listing.available = false;
    listing.hasPendingRevision = false;
    await listing.save();

    await deleteCloudinaryImages(publicIds);

    return res.status(200).json({
      success: true,
      message: 'Listing archived successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicProducts(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      gender = '',
      size = '',
      condition = '',
      occasion = '',
      minPrice,
      maxPrice,
      startDate = '',
      endDate = '',
      sort = 'recommended',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {
      approvalStatus: APPROVAL_STATUSES.APPROVED,
      listingStatus: LISTING_STATUSES.APPROVED,
      available: true,
    };

    const splitParam = (val) =>
      String(val || '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

    const categories = splitParam(category);
    if (categories.length) filter.categorySlug = { $in: categories };

    const genders = splitParam(gender);
    if (genders.length) filter.gender = { $in: genders };

    const sizes = splitParam(size);
    if (sizes.length) filter.size = { $in: sizes };

    const conditions = splitParam(condition);
    if (conditions.length) filter.condition = { $in: conditions };

    const occasions = splitParam(occasion);
    if (occasions.length) filter.occasionSlug = { $in: occasions };

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerDay = {};
      if (minPrice !== undefined && minPrice !== '') filter.pricePerDay.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
        filter.pricePerDay.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.pricePerDay).length === 0) delete filter.pricePerDay;
    }

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { description: regex }, { brand: regex }, { category: regex }];
    }

    let sortObj = { popularityScore: -1, createdAt: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'price_asc') sortObj = { pricePerDay: 1 };
    else if (sort === 'price_desc') sortObj = { pricePerDay: -1 };

    const docs = await Product.find(filter)
      .populate('owner', 'name address.city')
      .sort(sortObj);

    const dateFiltered =
      startDate && endDate
        ? docs.filter((doc) => !dateRangeOverlaps(doc.bookedRanges, startDate, endDate))
        : docs;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 24));
    const total = dateFiltered.length;
    const paged = dateFiltered
      .slice((pageNum - 1) * limitNum, pageNum * limitNum)
      .map((doc) => doc.toPublicObject());

    return res.status(200).json({
      success: true,
      products: paged,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicProductById(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);

    const query = {
      approvalStatus: APPROVAL_STATUSES.APPROVED,
      listingStatus: LISTING_STATUSES.APPROVED,
      available: true,
      ...(isObjectId ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] } : { slug: idOrSlug }),
    };

    const productDoc = await Product.findOne(query).populate('owner', 'name address.city');
    if (!productDoc) {
      return next(new AppError('Product not found.', 404));
    }

    const relatedDocs = await Product.find({
      _id: { $ne: productDoc._id },
      approvalStatus: APPROVAL_STATUSES.APPROVED,
      listingStatus: LISTING_STATUSES.APPROVED,
      available: true,
      $or: [
        { categorySlug: productDoc.categorySlug },
        { occasionSlug: productDoc.occasionSlug },
      ],
    })
      .populate('owner', 'name address.city')
      .limit(4);

    return res.status(200).json({
      success: true,
      product: productDoc.toPublicObject(),
      related: relatedDocs.map((doc) => doc.toPublicObject()),
    });
  } catch (err) {
    return next(err);
  }
}
