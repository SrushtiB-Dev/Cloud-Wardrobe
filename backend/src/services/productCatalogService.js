import mongoose from 'mongoose';
import Product, { APPROVAL_STATUSES, LISTING_STATUSES } from '../models/Product.js';

/**
 * Temporary server-side catalog snapshot mirroring frontend mockProducts.js.
 * Used as a fallback for mock cw-* IDs alongside real MongoDB Product documents.
 */
const CATALOG_ITEMS = [
  {
    id: 'cw-101',
    name: 'Emerald Zari Silk Lehenga Set',
    category: 'Ethnic Wear',
    size: 'M',
    condition: 'Like New',
    pricePerDay: 1499,
    securityDeposit: 3000,
    deliveryCharge: 120,
    available: true,
    bookedRanges: [{ start: '2026-12-24', end: '2026-12-27' }],
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-102',
    name: 'Midnight Velvet Tailored Tuxedo',
    category: 'Men',
    size: 'L',
    condition: 'Mint',
    pricePerDay: 1299,
    securityDeposit: 2500,
    deliveryCharge: 100,
    available: true,
    bookedRanges: [{ start: '2026-12-20', end: '2026-12-22' }],
    image:
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-103',
    name: 'Champagne Satin Draped Gown',
    category: 'Occasion Wear',
    size: 'S',
    condition: 'Like New',
    pricePerDay: 1199,
    securityDeposit: 2500,
    deliveryCharge: 100,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-104',
    name: 'Ivory Chikankari Anarkali',
    category: 'Women',
    size: 'M',
    condition: 'Gently Used',
    pricePerDay: 899,
    securityDeposit: 1800,
    deliveryCharge: 80,
    available: false,
    bookedRanges: [{ start: '2026-12-14', end: '2026-12-18' }],
    image:
      'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-201',
    name: 'Forest Green Bandhgala Jacket',
    category: 'Men',
    size: 'M',
    condition: 'Like New',
    pricePerDay: 999,
    securityDeposit: 2000,
    deliveryCharge: 90,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-202',
    name: 'Structured Wool Trench Coat',
    category: 'Western Wear',
    size: 'S',
    condition: 'Mint',
    pricePerDay: 749,
    securityDeposit: 1500,
    deliveryCharge: 0,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-203',
    name: 'Handwoven Banarasi Silk Saree',
    category: 'Ethnic Wear',
    size: 'Free Size',
    condition: 'Like New',
    pricePerDay: 1350,
    securityDeposit: 3000,
    deliveryCharge: 100,
    available: true,
    bookedRanges: [{ start: '2026-12-28', end: '2026-12-30' }],
    image:
      'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-204',
    name: 'Gold Embellished Clutch & Potli',
    category: 'Accessories',
    size: 'One Size',
    condition: 'Mint',
    pricePerDay: 399,
    securityDeposit: 800,
    deliveryCharge: 60,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-301',
    name: 'Ivory Embroidered Royal Sherwani',
    category: 'Occasion Wear',
    size: 'L',
    condition: 'Mint',
    pricePerDay: 1899,
    securityDeposit: 4000,
    deliveryCharge: 150,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-302',
    name: 'Noir Asymmetric Cocktail Dress',
    category: 'Western Wear',
    size: 'XS',
    condition: 'Like New',
    pricePerDay: 950,
    securityDeposit: 2000,
    deliveryCharge: 80,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-303',
    name: 'Charcoal Pinstripe Three-Piece Suit',
    category: 'Men',
    size: 'XL',
    condition: 'Like New',
    pricePerDay: 1150,
    securityDeposit: 2500,
    deliveryCharge: 100,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-304',
    name: 'Blush Floral Organza Midi Dress',
    category: 'Women',
    size: 'M',
    condition: 'Mint',
    pricePerDay: 649,
    securityDeposit: 1200,
    deliveryCharge: 0,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-305',
    name: 'Denim & Suede Moto Jacket',
    category: 'Western Wear',
    size: 'L',
    condition: 'Gently Used',
    pricePerDay: 549,
    securityDeposit: 1000,
    deliveryCharge: 70,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cw-306',
    name: 'Weekend Linen Co-ord Set',
    category: 'Women',
    size: 'S',
    condition: 'Like New',
    pricePerDay: 499,
    securityDeposit: 1000,
    deliveryCharge: 0,
    available: true,
    bookedRanges: [],
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  },
];

const CATALOG_MAP = new Map(CATALOG_ITEMS.map((item) => [item.id, item]));

export function getCatalogProductById(productId) {
  return CATALOG_MAP.get(String(productId || '').trim()) || null;
}

export async function resolveProductById(productId) {
  const idStr = String(productId || '').trim();
  if (mongoose.Types.ObjectId.isValid(idStr)) {
    const doc = await Product.findOne({
      _id: idStr,
      approvalStatus: APPROVAL_STATUSES.APPROVED,
      listingStatus: LISTING_STATUSES.APPROVED,
    }).populate('owner', 'name address.city');
    if (!doc) return null;
    const pub = doc.toPublicObject();
    pub.ownerId = doc.owner?._id?.toString() || '';
    return pub;
  }
  return getCatalogProductById(idStr);
}

export async function resolveProductsMap(productIds = []) {
  const map = new Map();
  const objectIds = [];

  for (const rawId of productIds) {
    const idStr = String(rawId || '').trim();
    if (!idStr) continue;
    if (mongoose.Types.ObjectId.isValid(idStr)) {
      objectIds.push(idStr);
    } else {
      const mockItem = getCatalogProductById(idStr);
      if (mockItem) map.set(idStr, mockItem);
    }
  }

  if (objectIds.length > 0) {
    const docs = await Product.find({
      _id: { $in: objectIds },
      approvalStatus: APPROVAL_STATUSES.APPROVED,
      listingStatus: LISTING_STATUSES.APPROVED,
    }).populate('owner', 'name address.city');
    for (const doc of docs) {
      const pub = doc.toPublicObject();
      pub.ownerId = doc.owner?._id?.toString() || '';
      map.set(pub.id, pub);
    }
  }

  return map;
}

export function validateRentalDates(product, startDate, endDate) {
  if (!product) {
    return { valid: false, message: 'Product not found.' };
  }
  if (!product.available) {
    return { valid: false, message: 'This outfit is currently unavailable for rent.' };
  }
  if (!startDate || !endDate) {
    return { valid: false, message: 'Both start date and return date are required.' };
  }

  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { valid: false, message: 'Invalid rental date format.' };
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (start < today) {
    return { valid: false, message: 'Start date cannot be in the past.' };
  }
  if (end < start) {
    return { valid: false, message: 'Return date must be on or after the start date.' };
  }

  const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  if (days > 30) {
    return { valid: false, message: 'Maximum rental duration per booking is 30 days.' };
  }

  const overlaps = (product.bookedRanges || []).some((range) => {
    const bStart = new Date(`${range.start}T00:00:00Z`);
    const bEnd = new Date(`${range.end}T00:00:00Z`);
    return start <= bEnd && end >= bStart;
  });

  if (overlaps) {
    return { valid: false, message: 'Selected dates overlap with an existing booking.' };
  }

  return { valid: true, days };
}
