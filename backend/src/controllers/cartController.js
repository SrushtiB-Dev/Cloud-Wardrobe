import Cart from '../models/Cart.js';
import {
  resolveProductById,
  resolveProductsMap,
  validateRentalDates,
} from '../services/productCatalogService.js';
import { AppError } from '../utils/AppError.js';

async function buildCartResponse(cartDoc) {
  const rawItems = cartDoc?.items || [];
  const productMap = await resolveProductsMap(rawItems.map((i) => i.productId));

  const hydratedItems = [];
  let totalRentalCharges = 0;
  let totalSecurityDeposit = 0;
  let totalDeliveryCharges = 0;

  for (const entry of rawItems) {
    const product = productMap.get(entry.productId);
    if (!product) continue;

    const start = new Date(`${entry.startDate}T00:00:00Z`);
    const end = new Date(`${entry.endDate}T00:00:00Z`);
    const days = Math.max(
      1,
      Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );

    const rentalCharges = product.pricePerDay * days;
    const securityDeposit = product.securityDeposit || 0;
    const deliveryCharge = product.deliveryCharge || 0;
    const estimatedTotal = rentalCharges + securityDeposit + deliveryCharge;

    totalRentalCharges += rentalCharges;
    totalSecurityDeposit += securityDeposit;
    totalDeliveryCharges += deliveryCharge;

    hydratedItems.push({
      productId: entry.productId,
      startDate: entry.startDate,
      endDate: entry.endDate,
      days,
      addedAt: entry.addedAt,
      pricing: {
        pricePerDay: product.pricePerDay,
        rentalCharges,
        securityDeposit,
        deliveryCharge,
        estimatedTotal,
      },
      product,
    });
  }

  return {
    items: hydratedItems,
    count: hydratedItems.length,
    summary: {
      totalRentalCharges,
      totalSecurityDeposit,
      totalDeliveryCharges,
      estimatedTotalPayable: totalRentalCharges + totalSecurityDeposit + totalDeliveryCharges,
      isConfirmedBooking: false,
    },
  };
}

export async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    return res.status(200).json({
      success: true,
      ...(await buildCartResponse(cart)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function addToCart(req, res, next) {
  try {
    const productId = String(req.body.productId || '').trim();
    const startDate = String(req.body.startDate || '').trim();
    const endDate = String(req.body.endDate || '').trim();

    const product = await resolveProductById(productId);
    if (product && product.ownerId && product.ownerId === req.user._id.toString()) {
      return next(new AppError('You cannot rent your own clothing listing.', 400));
    }

    const check = validateRentalDates(product, startDate, endDate);
    if (!check.valid) {
      return next(new AppError(check.message, product ? 400 : 404));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [{ productId, startDate, endDate }],
      });
    } else {
      const existing = cart.items.find((item) => item.productId === productId);
      if (existing) {
        existing.startDate = startDate;
        existing.endDate = endDate;
      } else {
        cart.items.push({ productId, startDate, endDate });
      }
      await cart.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Added to rental cart.',
      ...(await buildCartResponse(cart)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateCartItemDates(req, res, next) {
  try {
    const productId = String(req.params.productId || '').trim();
    const startDate = String(req.body.startDate || '').trim();
    const endDate = String(req.body.endDate || '').trim();

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return next(new AppError('Cart item not found.', 404));
    }

    const existing = cart.items.find((item) => item.productId === productId);
    if (!existing) {
      return next(new AppError('Cart item not found.', 404));
    }

    const product = await resolveProductById(productId);
    const check = validateRentalDates(product, startDate, endDate);
    if (!check.valid) {
      return next(new AppError(check.message, 400));
    }

    existing.startDate = startDate;
    existing.endDate = endDate;
    await cart.save();

    return res.status(200).json({
      success: true,
      message: 'Rental dates updated.',
      ...(await buildCartResponse(cart)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function removeFromCart(req, res, next) {
  try {
    const productId = String(req.params.productId || '').trim();
    const cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
      cart.items = cart.items.filter((item) => item.productId !== productId);
      await cart.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Removed from rental cart.',
      ...(await buildCartResponse(cart)),
    });
  } catch (err) {
    return next(err);
  }
}
