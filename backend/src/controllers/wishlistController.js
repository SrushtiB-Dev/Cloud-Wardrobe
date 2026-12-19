import Wishlist from '../models/Wishlist.js';
import {
  resolveProductById,
  resolveProductsMap,
} from '../services/productCatalogService.js';
import { AppError } from '../utils/AppError.js';

async function hydrateWishlist(wishlistDoc) {
  const rawItems = wishlistDoc?.items || [];
  const productMap = await resolveProductsMap(rawItems.map((i) => i.productId));

  const items = rawItems
    .map((entry) => {
      const product = productMap.get(entry.productId);
      if (!product) return null;
      return {
        productId: entry.productId,
        addedAt: entry.addedAt,
        product,
      };
    })
    .filter(Boolean);

  return {
    items,
    count: items.length,
  };
}

export async function getWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    return res.status(200).json({
      success: true,
      ...(await hydrateWishlist(wishlist)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function addToWishlist(req, res, next) {
  try {
    const productId = String(req.body.productId || '').trim();
    const product = await resolveProductById(productId);
    if (!product) {
      return next(new AppError('Product not found in catalog.', 404));
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        items: [{ productId }],
      });
    } else {
      const exists = wishlist.items.some((item) => item.productId === productId);
      if (!exists) {
        wishlist.items.push({ productId });
        await wishlist.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Added to wishlist.',
      ...(await hydrateWishlist(wishlist)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function removeFromWishlist(req, res, next) {
  try {
    const productId = String(req.params.productId || '').trim();
    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (wishlist) {
      wishlist.items = wishlist.items.filter((item) => item.productId !== productId);
      await wishlist.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Removed from wishlist.',
      ...(await hydrateWishlist(wishlist)),
    });
  } catch (err) {
    return next(err);
  }
}
