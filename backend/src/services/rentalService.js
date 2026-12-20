import mongoose from 'mongoose';
import Product, { APPROVAL_STATUSES, LISTING_STATUSES } from '../models/Product.js';
import Rental, { DATE_RESERVING_STATUSES } from '../models/Rental.js';
import Notification from '../models/Notification.js';

export function parseAndValidateRentalDates(startDateStr, endDateStr) {
  const startTrim = String(startDateStr || '').trim();
  const endTrim = String(endDateStr || '').trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(startTrim) || !/^\d{4}-\d{2}-\d{2}$/.test(endTrim)) {
    return { valid: false, message: 'Dates must be in YYYY-MM-DD format.' };
  }

  const startDate = new Date(`${startTrim}T00:00:00.000Z`);
  const endDate = new Date(`${endTrim}T00:00:00.000Z`);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return { valid: false, message: 'Invalid rental date provided.' };
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (startDate < today) {
    return { valid: false, message: 'Start date cannot be in the past.' };
  }

  if (endDate < startDate) {
    return { valid: false, message: 'Return date must be on or after the start date.' };
  }

  const durationDays =
    Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  if (durationDays > 30) {
    return { valid: false, message: 'Maximum rental duration per booking is 30 days.' };
  }

  return {
    valid: true,
    startDate,
    endDate,
    startDateStr: startTrim,
    endDateStr: endTrim,
    durationDays,
  };
}

export function calculateRentalPricingSnapshot(product, durationDays) {
  const pricePerDaySnapshot = Number(product.pricePerDay);
  const rentalChargesSnapshot = pricePerDaySnapshot * durationDays;
  const securityDepositSnapshot = Number(product.securityDeposit || 0);
  const deliveryChargeSnapshot = Number(product.deliveryCharge || 0);
  const totalEstimatedPayableSnapshot =
    rentalChargesSnapshot + securityDepositSnapshot + deliveryChargeSnapshot;

  return {
    pricePerDaySnapshot,
    rentalChargesSnapshot,
    securityDepositSnapshot,
    deliveryChargeSnapshot,
    totalEstimatedPayableSnapshot,
  };
}

export function hasBookedRangeOverlap(bookedRanges = [], startDateStr, endDateStr) {
  return (bookedRanges || []).some(
    (range) => range.start <= endDateStr && range.end >= startDateStr
  );
}

export async function checkProductDateAvailability({
  product,
  startDate,
  endDate,
  startDateStr,
  endDateStr,
  excludeRentalId = null,
  session = null,
}) {
  if (
    !product ||
    product.approvalStatus !== APPROVAL_STATUSES.APPROVED ||
    product.listingStatus !== LISTING_STATUSES.APPROVED ||
    !product.available
  ) {
    return { available: false, reason: 'This outfit is not currently available for rent.' };
  }

  if (hasBookedRangeOverlap(product.bookedRanges, startDateStr, endDateStr)) {
    return { available: false, reason: 'Selected dates overlap with an existing reservation.' };
  }

  const overlapQuery = {
    product: product._id,
    status: { $in: DATE_RESERVING_STATUSES },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  };
  if (excludeRentalId) {
    overlapQuery._id = { $ne: excludeRentalId };
  }

  const query = Rental.findOne(overlapQuery);
  if (session) query.session(session);
  const conflictingRental = await query;

  if (conflictingRental) {
    return {
      available: false,
      reason: 'Selected dates are already reserved by another booking.',
    };
  }

  return { available: true };
}

/**
 * Atomically reserves [startDateStr, endDateStr] on Product.bookedRanges.
 * Prevents concurrent acceptances from double-booking even on standalone MongoDB.
 */
export async function reserveProductDateRange(productId, startDateStr, endDateStr, session = null) {
  const options = { new: true };
  if (session) options.session = session;

  return Product.findOneAndUpdate(
    {
      _id: productId,
      approvalStatus: APPROVAL_STATUSES.APPROVED,
      listingStatus: LISTING_STATUSES.APPROVED,
      available: true,
      bookedRanges: {
        $not: {
          $elemMatch: {
            start: { $lte: endDateStr },
            end: { $gte: startDateStr },
          },
        },
      },
    },
    {
      $push: {
        bookedRanges: { start: startDateStr, end: endDateStr },
      },
    },
    options
  );
}

export async function releaseProductDateRange(productId, startDateStr, endDateStr, session = null) {
  const options = { new: true };
  if (session) options.session = session;

  return Product.findByIdAndUpdate(
    productId,
    {
      $pull: {
        bookedRanges: { start: startDateStr, end: endDateStr },
      },
    },
    options
  );
}

/**
 * Runs work inside a MongoDB transaction when supported (replica set / mongos),
 * gracefully falling back to atomic single-document operations on standalone MongoDB.
 */
export async function runWithOptionalTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    try {
      await session.withTransaction(async () => {
        result = await work(session);
      });
      return { result, usedTransaction: true };
    } catch (err) {
      const msg = String(err?.message || '');
      const isUnsupportedTxn =
        err?.code === 20 ||
        err?.codeName === 'IllegalOperation' ||
        /Transaction numbers are only allowed on a replica set/i.test(msg);
      if (!isUnsupportedTxn) {
        throw err;
      }
      result = await work(null);
      return { result, usedTransaction: false };
    }
  } finally {
    await session.endSession();
  }
}

export async function createInAppNotification({
  recipient,
  type,
  title,
  message,
  relatedRental = null,
}) {
  if (!recipient) return null;
  try {
    return await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedRental,
    });
  } catch {
    return null;
  }
}
