import api from './api';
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

function filterMockProducts(filters = {}) {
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
    if (categories.length > 0 && !categories.includes(item.categorySlug)) return false;
    if (genders.length > 0 && !genders.includes(item.gender)) return false;
    if (sizes.length > 0 && !sizes.includes(item.size)) return false;
    if (conditions.length > 0 && !conditions.includes(item.condition)) return false;
    if (occasions.length > 0 && !occasions.includes(item.occasionSlug)) return false;
    if (item.pricePerDay < minPrice || item.pricePerDay > maxPrice) return false;
    if (startDate && endDate && !isProductAvailableForDates(item, startDate, endDate)) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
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
}

function hasActiveFilters(filters = {}) {
  return Boolean(
    filters.search ||
      filters.categories?.length ||
      filters.genders?.length ||
      filters.sizes?.length ||
      filters.conditions?.length ||
      filters.occasions?.length ||
      filters.minPrice > 0 ||
      (filters.maxPrice !== undefined && filters.maxPrice < Infinity) ||
      (filters.startDate && filters.endDate)
  );
}

/**
 * Fetches approved, available public products from the backend API.
 * Falls back to MOCK_PRODUCTS only when the database has no approved listings yet
 * or the API is offline, never mixing mock and real DB products.
 */
export async function fetchProducts(filters = {}) {
  try {
    const params = {
      search: filters.search || undefined,
      category: filters.categories?.length ? filters.categories.join(',') : undefined,
      gender: filters.genders?.length ? filters.genders.join(',') : undefined,
      size: filters.sizes?.length ? filters.sizes.join(',') : undefined,
      condition: filters.conditions?.length ? filters.conditions.join(',') : undefined,
      occasion: filters.occasions?.length ? filters.occasions.join(',') : undefined,
      minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
      maxPrice:
        filters.maxPrice !== undefined && filters.maxPrice < Infinity
          ? filters.maxPrice
          : undefined,
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      sort: filters.sort || 'recommended',
      limit: filters.limit || 24,
    };

    const { data } = await api.get('/products', { params });
    if (Array.isArray(data.products)) {
      if (data.products.length > 0 || hasActiveFilters(filters)) {
        return data.products;
      }
    }
  } catch {
    // Development fallback when backend/MongoDB is unavailable
  }

  return filterMockProducts(filters);
}

export async function fetchProductById(id) {
  try {
    const { data } = await api.get(`/products/${encodeURIComponent(id)}`);
    if (data?.product) {
      return {
        product: data.product,
        related: data.related || [],
      };
    }
  } catch {
    // Fall through to mock check for cw-* development IDs
  }

  const product = MOCK_PRODUCTS.find((item) => item.id === id) || null;
  if (!product) return null;

  const related = MOCK_PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      (item.categorySlug === product.categorySlug || item.occasionSlug === product.occasionSlug)
  ).slice(0, 4);

  return { product, related };
}
