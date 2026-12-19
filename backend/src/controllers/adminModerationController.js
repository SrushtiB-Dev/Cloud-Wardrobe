import mongoose from 'mongoose';
import Product, { APPROVAL_STATUSES, LISTING_STATUSES } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { deleteCloudinaryImages } from '../services/cloudinaryService.js';

export async function getAdminListings(req, res, next) {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    const query = {};
    if (status && status !== 'all') {
      query.listingStatus = status;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));

    const [listings, total] = await Promise.all([
      Product.find(query)
        .populate('owner', 'name email phone address.city')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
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

export async function getAdminPendingRevisions(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const query = {
      hasPendingRevision: true,
      'pendingRevision.status': 'pending',
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));

    const [listings, total] = await Promise.all([
      Product.find(query)
        .populate('owner', 'name email phone address.city')
        .sort({ 'pendingRevision.submittedAt': -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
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

export async function getAdminListingById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findById(id).populate('owner', 'name email phone address');
    if (!listing) {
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

export async function approveListing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findById(id);
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    listing.approvalStatus = APPROVAL_STATUSES.APPROVED;
    listing.listingStatus = listing.available
      ? LISTING_STATUSES.APPROVED
      : LISTING_STATUSES.UNAVAILABLE;
    listing.reviewedBy = req.user._id;
    listing.reviewedAt = new Date();
    listing.adminRemarks = String(req.body.remarks || '').trim();

    await listing.save();

    return res.status(200).json({
      success: true,
      message: 'Listing approved.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function rejectListing(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findById(id);
    if (!listing || listing.listingStatus === LISTING_STATUSES.ARCHIVED) {
      return next(new AppError('Listing not found.', 404));
    }

    listing.approvalStatus = APPROVAL_STATUSES.REJECTED;
    listing.listingStatus = LISTING_STATUSES.REJECTED;
    listing.reviewedBy = req.user._id;
    listing.reviewedAt = new Date();
    listing.adminRemarks = String(req.body.remarks || '').trim();

    await listing.save();

    return res.status(200).json({
      success: true,
      message: 'Listing rejected with remarks.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function approveRevision(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findById(id);
    if (!listing || !listing.hasPendingRevision || listing.pendingRevision?.status !== 'pending') {
      return next(new AppError('No pending revision found for this listing.', 404));
    }

    const proposed = listing.pendingRevision.proposedData?.toObject
      ? listing.pendingRevision.proposedData.toObject()
      : { ...listing.pendingRevision.proposedData };

    const oldPublicIds = (listing.images || []).map((i) => i.publicId).filter(Boolean);
    const newPublicIds = new Set(
      (proposed.images || []).map((i) => i.publicId).filter(Boolean)
    );
    const obsoletePublicIds =
      proposed.images && proposed.images.length > 0
        ? oldPublicIds.filter((pid) => !newPublicIds.has(pid))
        : [];

    for (const [key, val] of Object.entries(proposed)) {
      if (val !== undefined) {
        listing[key] = val;
      }
    }

    listing.hasPendingRevision = false;
    listing.pendingRevision = {
      status: null,
      proposedData: null,
      submittedAt: listing.pendingRevision.submittedAt,
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      adminRemarks: String(req.body.remarks || '').trim(),
    };

    await listing.save();
    await deleteCloudinaryImages(obsoletePublicIds);

    return res.status(200).json({
      success: true,
      message: 'Revision approved and published.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function rejectRevision(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid listing ID.', 400));
    }

    const listing = await Product.findById(id);
    if (!listing || !listing.hasPendingRevision || listing.pendingRevision?.status !== 'pending') {
      return next(new AppError('No pending revision found for this listing.', 404));
    }

    listing.hasPendingRevision = false;
    listing.pendingRevision.status = 'rejected';
    listing.pendingRevision.reviewedBy = req.user._id;
    listing.pendingRevision.reviewedAt = new Date();
    listing.pendingRevision.adminRemarks = String(req.body.remarks || '').trim();

    await listing.save();

    return res.status(200).json({
      success: true,
      message: 'Revision rejected. Previously approved listing remains public.',
      listing,
    });
  } catch (err) {
    return next(err);
  }
}
