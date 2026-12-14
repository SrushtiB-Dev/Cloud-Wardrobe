import { MOCK_PRODUCTS } from '../data/mockProducts';

/**
 * Checks whether a product is free for a given [startDate, endDate] inclusive range.
 */
export function isProductAvailableForDates(product, startDate, endDate) {
  if (!product.available && (!startDate || !endDate)) {
    return false;
  }
  if (!startDate || !endDate) {
    return product.available;
  }

  const reqStart = new Date(startDate);
  const reqEnd = new Date(endDate);
  if (Number.isNaN(reqStart.getTime()) || Number.isNaN(reqEnd.getTime()) || reqEnd < reqStart) {
    return false;
  }

  const ranges = product.bookedRanges || [];
  return !ranges.some((range) => {
    const bStart = new Date(range.start);
    const bEnd = new Date(range.end);
    return reqStart <= bEnd && reqEnd >= bStart;
  });
}

/**
 * Abstracted product data service.
 * Currently backed by MOCK_PRODUCTS; structured for seamless API replacement in Phase 3.
 */
export async function fetchProducts(filters = {}) {
  const {
    search = '',
    categories = [],
    genders = [],
    sizes = [],
    conditions = [],
    occasions = [],
    minPrice = 0,
    maxPrice = Infinity,
    startDate = '',
    endDate = '',
    sort = 'recommended',
  } = filters;

  const query = search.trim().toLowerCase();

  const filtered = MOCK_PRODUCTS.filter((item) => {
    if (query) {
      const haystack = `${item.name} ${item.category} ${item.occasion} ${item.brand || ''} ${item.size} ${item.description}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (categories.length > 0 && !categories.includes(item.categorySlug)) {
      return false;
    }

    if (genders.length > 0 && !genders.includes(item.gender)) {
      return false;
    }

    if (sizes.length > 0 && !sizes.includes(item.size)) {
      return false;
    }

    if (conditions.length > 0 && !conditions.includes(item.condition)) {
      return false;
    }

    if (occasions.length > 0 && !occasions.includes(item.occasionSlug)) {
      return false;
    }

    if (item.pricePerDay < minPrice || item.pricePerDay > maxPrice) {
      return false;
    }

    if (startDate && endDate) {
      if (!isProductAvailableForDates(item, startDate, endDate)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'price_asc':
        return a.pricePerDay - b.pricePerDay;
      case 'price_desc':
        return b.pricePerDay - a.pricePerDay;
      case 'recommended':
      default:
        return b.popularityScore - a.popularityScore;
    }
  });

  return sorted;
}

export async function fetchProductById(id) {
  const product = MOCK_PRODUCTS.find((item) => item.id === id) || null;
  if (!product) return null;

  const related = MOCK_PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      (item.categorySlug === product.categorySlug || item.occasionSlug === product.occasionSlug)
  ).slice(0, 4);

  return { product, related };
}
