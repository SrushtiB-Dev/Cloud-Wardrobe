import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Rental, { RENTAL_STATUSES } from '../models/Rental.js';
import { NOTIFICATION_TYPES } from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import {
  parseAndValidateRentalDates,
  calculateRentalPricingSnapshot,
  checkProductDateAvailability,
  reserveProductDateRange,
  releaseProductDateRange,
  runWithOptionalTransaction,
  createInAppNotification,
} from '../services/rentalService.js';

const SAFE_PRODUCT_FIELDS = 'title slug images category size condition pricePerDay securityDeposit deliveryCharge';
const SAFE_USER_FIELDS = 'name address.city';

export async function checkAvailability(req, res, next) {
  try {
    const { productId } = req.params;
    const { startDate, endDate } = req.query;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError('Invalid product ID.', 400));
    }

    const dateCheck = parseAndValidateRentalDates(startDate, endDate);
    if (!dateCheck.valid) {
      return res.status(200).json({
        success: true,
        available: false,
        reason: dateCheck.message,
      });
    }

    const product = await Product.findById(productId);
    const availability = await checkProductDateAvailability({
      product,
      ...dateCheck,
    });

    const pricing = availability.available
      ? calculateRentalPricingSnapshot(product, dateCheck.durationDays)
      : null;

    return res.status(200).json({
      success: true,
      available: availability.available,
      reason: availability.reason || '',
      durationDays: dateCheck.durationDays,
      pricing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createRentalRequest(req, res, next) {
  try {
    const { productId, startDate, endDate, renterNote = '' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return next(new AppError('Invalid product ID.', 400));
    }

    const dateCheck = parseAndValidateRentalDates(startDate, endDate);
    if (!dateCheck.valid) {
      return next(new AppError(dateCheck.message, 400));
    }

    const product = await Product.findById(productId);
    if (!product) {
      return next(new AppError('Product not found.', 404));
    }

    if (product.owner.toString() === req.user._id.toString()) {
      return next(new AppError('You cannot rent your own clothing listing.', 400));
    }

    const availability = await checkProductDateAvailability({
      product,
      ...dateCheck,
    });
    if (!availability.available) {
      return next(new AppError(availability.reason, 409));
    }

    // Prevent duplicate overlapping pending request from the same renter
    const duplicatePending = await Rental.findOne({
      product: product._id,
      renter: req.user._id,
      status: RENTAL_STATUSES.PENDING,
      startDate: { $lte: dateCheck.endDate },
      endDate: { $gte: dateCheck.startDate },
    });
    if (duplicatePending) {
      return next(
        new AppError('You already have a pending rental request for overlapping dates.', 409)
      );
    }

    const pricing = calculateRentalPricingSnapshot(product, dateCheck.durationDays);

    const rental = await Rental.create({
      product: product._id,
      renter: req.user._id,
      owner: product.owner,
      startDate: dateCheck.startDate,
      endDate: dateCheck.endDate,
      startDateStr: dateCheck.startDateStr,
      endDateStr: dateCheck.endDateStr,
      durationDays: dateCheck.durationDays,
      ...pricing,
      status: RENTAL_STATUSES.PENDING,
      renterNote: String(renterNote || '').trim(),
      statusHistory: [
        {
          status: RENTAL_STATUSES.PENDING,
          changedBy: req.user._id,
          role: 'renter',
          note: 'Rental request submitted.',
        },
      ],
    });

    await createInAppNotification({
      recipient: product.owner,
      type: NOTIFICATION_TYPES.RENTAL_REQUESTED,
      title: 'New Rental Request',
      message: `${req.user.name} requested to rent "${product.title}" (${dateCheck.startDateStr} to ${dateCheck.endDateStr}).`,
      relatedRental: rental._id,
    });

    const populated = await Rental.findById(rental._id)
      .populate('product', SAFE_PRODUCT_FIELDS)
      .populate('owner', SAFE_USER_FIELDS);

    return res.status(201).json({
      success: true,
      message: 'Rental request sent to the outfit owner.',
      rental: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyRentals(req, res, next) {
  try {
    const { status, group, page = 1, limit = 20 } = req.query;
    const query = { renter: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    } else if (group === 'requests') {
      query.status = { $in: [RENTAL_STATUSES.PENDING, RENTAL_STATUSES.ACCEPTED] };
    } else if (group === 'upcoming') {
      query.status = RENTAL_STATUSES.CONFIRMED;
    } else if (group === 'active') {
      query.status = RENTAL_STATUSES.ACTIVE;
    } else if (group === 'history') {
      query.status = {
        $in: [RENTAL_STATUSES.COMPLETED, RENTAL_STATUSES.CANCELLED, RENTAL_STATUSES.REJECTED],
      };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));

    const [rentals, total] = await Promise.all([
      Rental.find(query)
        .populate('product', SAFE_PRODUCT_FIELDS)
        .populate('owner', SAFE_USER_FIELDS)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Rental.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      rentals,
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

export async function getRentalHistory(req, res, next) {
  req.query.group = 'history';
  return getMyRentals(req, res, next);
}

export async function getRentalById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid rental ID.', 400));
    }

    const rental = await Rental.findById(id)
      .populate('product', SAFE_PRODUCT_FIELDS)
      .populate('owner', SAFE_USER_FIELDS)
      .populate('renter', SAFE_USER_FIELDS);

    if (!rental) {
      return next(new AppError('Rental not found.', 404));
    }

    const userId = req.user._id.toString();
    const isRenter = rental.renter?._id?.toString() === userId;
    const isOwner = rental.owner?._id?.toString() === userId;

    if (!isRenter && !isOwner) {
      return next(new AppError('You do not have permission to view this rental.', 403));
    }

    return res.status(200).json({
      success: true,
      rental,
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancelRentalRequest(req, res, next) {
  try {
    const { id } = req.params;
    const reason = String(req.body.reason || 'Cancelled by renter').trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid rental ID.', 400));
    }

    const { result } = await runWithOptionalTransaction(async (session) => {
      const rentalQuery = Rental.findById(id).populate('product', 'title');
      if (session) rentalQuery.session(session);
      const rental = await rentalQuery;

      if (!rental) {
        throw new AppError('Rental request not found.', 404);
      }

      if (rental.renter.toString() !== req.user._id.toString()) {
        throw new AppError('Only the renter can cancel this rental request.', 403);
      }

      if (
        rental.status !== RENTAL_STATUSES.PENDING &&
        rental.status !== RENTAL_STATUSES.ACCEPTED
      ) {
        throw new AppError(
          `Rentals with status "${rental.status}" cannot be cancelled here.`,
          400
        );
      }

      const wasAccepted = rental.status === RENTAL_STATUSES.ACCEPTED;

      rental.status = RENTAL_STATUSES.CANCELLED;
      rental.cancellation = {
        cancelledBy: req.user._id,
        cancelledByRole: 'renter',
        reason,
        cancelledAt: new Date(),
      };
      rental.statusHistory.push({
        status: RENTAL_STATUSES.CANCELLED,
        changedBy: req.user._id,
        role: 'renter',
        note: reason,
      });

      await rental.save(session ? { session } : undefined);

      if (wasAccepted) {
        await releaseProductDateRange(
          rental.product._id || rental.product,
          rental.startDateStr,
          rental.endDateStr,
          session
        );
      }

      return rental;
    });

    await createInAppNotification({
      recipient: result.owner,
      type: NOTIFICATION_TYPES.RENTAL_CANCELLED,
      title: 'Rental Request Cancelled',
      message: `A rental request for "${result.product?.title || 'your outfit'}" (${result.startDateStr} to ${result.endDateStr}) was cancelled by the renter.`,
      relatedRental: result._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Rental request cancelled successfully.',
      rental: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getOwnerIncomingRentals(req, res, next) {
  try {
    const { status, group, page = 1, limit = 20 } = req.query;
    const query = { owner: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    } else if (group === 'incoming') {
      query.status = RENTAL_STATUSES.PENDING;
    } else if (group === 'managed') {
      query.status = {
        $in: [
          RENTAL_STATUSES.ACCEPTED,
          RENTAL_STATUSES.CONFIRMED,
          RENTAL_STATUSES.ACTIVE,
          RENTAL_STATUSES.COMPLETED,
        ],
      };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));

    const [rentals, total] = await Promise.all([
      Rental.find(query)
        .populate('product', SAFE_PRODUCT_FIELDS)
        .populate('renter', SAFE_USER_FIELDS)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Rental.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      rentals,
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

export async function acceptRentalRequest(req, res, next) {
  try {
    const { id } = req.params;
    const note = String(req.body.note || '').trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid rental ID.', 400));
    }

    const { result } = await runWithOptionalTransaction(async (session) => {
      const rentalQuery = Rental.findById(id).populate('product');
      if (session) rentalQuery.session(session);
      const rental = await rentalQuery;

      if (!rental) {
        throw new AppError('Rental request not found.', 404);
      }

      if (rental.owner.toString() !== req.user._id.toString()) {
        throw new AppError('Only the product owner can accept this request.', 403);
      }

      if (rental.status !== RENTAL_STATUSES.PENDING) {
        throw new AppError(`Cannot accept a rental request with status "${rental.status}".`, 400);
      }

      const availability = await checkProductDateAvailability({
        product: rental.product,
        startDate: rental.startDate,
        endDate: rental.endDate,
        startDateStr: rental.startDateStr,
        endDateStr: rental.endDateStr,
        excludeRentalId: rental._id,
        session,
      });

      if (!availability.available) {
        throw new AppError(availability.reason, 409);
      }

      // Atomic date reservation on Product.bookedRanges (guards concurrent accepts)
      const reservedProduct = await reserveProductDateRange(
        rental.product._id,
        rental.startDateStr,
        rental.endDateStr,
        session
      );
      if (!reservedProduct) {
        throw new AppError(
          'Selected dates were just reserved by another booking. Cannot accept.',
          409
        );
      }

      const updateOpts = { new: true };
      if (session) updateOpts.session = session;

      const updatedRental = await Rental.findOneAndUpdate(
        {
          _id: rental._id,
          owner: req.user._id,
          status: RENTAL_STATUSES.PENDING,
        },
        {
          $set: {
            status: RENTAL_STATUSES.ACCEPTED,
            ownerResponse: {
              decision: 'accepted',
              reason: note,
              respondedAt: new Date(),
            },
          },
          $push: {
            statusHistory: {
              status: RENTAL_STATUSES.ACCEPTED,
              changedBy: req.user._id,
              role: 'owner',
              note: note || 'Accepted by owner. Awaiting payment.',
            },
          },
        },
        updateOpts
      ).populate('product', SAFE_PRODUCT_FIELDS);

      if (!updatedRental) {
        await releaseProductDateRange(
          rental.product._id,
          rental.startDateStr,
          rental.endDateStr,
          session
        );
        throw new AppError('Rental request state changed concurrently.', 409);
      }

      return updatedRental;
    });

    await createInAppNotification({
      recipient: result.renter,
      type: NOTIFICATION_TYPES.RENTAL_ACCEPTED,
      title: 'Rental Request Accepted — Awaiting Payment',
      message: `Your request for "${result.product?.title || 'outfit'}" (${result.startDateStr} to ${result.endDateStr}) was accepted! Complete payment when checkout is enabled.`,
      relatedRental: result._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Rental request accepted and dates reserved. Awaiting payment.',
      rental: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function rejectRentalRequest(req, res, next) {
  try {
    const { id } = req.params;
    const reason = String(req.body.reason || '').trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid rental ID.', 400));
    }

    const rental = await Rental.findById(id).populate('product', SAFE_PRODUCT_FIELDS);
    if (!rental) {
      return next(new AppError('Rental request not found.', 404));
    }

    if (rental.owner.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the product owner can reject this request.', 403));
    }

    if (rental.status !== RENTAL_STATUSES.PENDING) {
      return next(
        new AppError(`Cannot reject a rental request with status "${rental.status}".`, 400)
      );
    }

    rental.status = RENTAL_STATUSES.REJECTED;
    rental.ownerResponse = {
      decision: 'rejected',
      reason,
      respondedAt: new Date(),
    };
    rental.statusHistory.push({
      status: RENTAL_STATUSES.REJECTED,
      changedBy: req.user._id,
      role: 'owner',
      note: reason,
    });

    await rental.save();

    await createInAppNotification({
      recipient: rental.renter,
      type: NOTIFICATION_TYPES.RENTAL_REJECTED,
      title: 'Rental Request Declined',
      message: `Your request for "${rental.product?.title || 'outfit'}" (${rental.startDateStr} to ${rental.endDateStr}) was declined: ${reason}`,
      relatedRental: rental._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Rental request rejected.',
      rental,
    });
  } catch (err) {
    return next(err);
  }
}
