import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpDown, X, ChevronRight, Sparkles } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import ProductGrid from '../components/product/ProductGrid';
import FilterSidebar from '../components/product/FilterSidebar';
import { FILTER_OPTIONS, MOCK_PRODUCTS } from '../data/mockProducts';
import { fetchProducts } from '../services/productService';

const INITIAL_FILTERS = {
  search: '',
  categories: [],
  genders: [],
  sizes: [],
  conditions: [],
  occasions: [],
  minPrice: 0,
  maxPrice: Infinity,
  startDate: '',
  endDate: '',
  sort: 'recommended',
};

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    search: searchParams.get('search') || '',
    categories: searchParams.get('category') ? [searchParams.get('category')] : [],
    occasions: searchParams.get('occasion') ? [searchParams.get('occasion')] : [],
    sort: searchParams.get('sort') || 'recommended',
  }));

  // Sync URL query changes (e.g. clicking navbar search or category links)
  useEffect(() => {
    const cat = searchParams.get('category');
    const occ = searchParams.get('occasion');
    const search = searchParams.get('search') || '';
    const sort = searchParams.get('sort') || 'recommended';

    setFilters((prev) => ({
      ...prev,
      search,
      categories: cat ? [cat] : [],
      occasions: occ ? [occ] : [],
      sort,
    }));
  }, [searchParams]);

  // Fetch filtered products via abstracted service
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchProducts(filters).then((result) => {
      if (active) {
        setProducts(result);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [filters]);

  const handleToggleArrayFilter = (key, value) => {
    setFilters((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== value) : [...prev[key], value],
      };
    });
  };

  const handlePriceRangeChange = (minPrice, maxPrice) => {
    setFilters((prev) => ({ ...prev, minPrice, maxPrice }));
  };

  const handleDateChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSortChange = (sort) => {
    setFilters((prev) => ({ ...prev, sort }));
  };

  const handleClearAll = () => {
    setFilters(INITIAL_FILTERS);
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  // Compute active filter chips
  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.search) {
      chips.push({ key: 'search', label: `Search: "${filters.search}"` });
    }
    filters.categories.forEach((slug) => {
      const found = FILTER_OPTIONS.categories.find((c) => c.slug === slug);
      chips.push({ key: 'categories', value: slug, label: found ? found.label : slug });
    });
    filters.genders.forEach((g) => chips.push({ key: 'genders', value: g, label: g }));
    filters.sizes.forEach((s) => chips.push({ key: 'sizes', value: s, label: `Size: ${s}` }));
    filters.conditions.forEach((c) => chips.push({ key: 'conditions', value: c, label: c }));
    filters.occasions.forEach((slug) => {
      const found = FILTER_OPTIONS.occasions.find((o) => o.slug === slug);
      chips.push({ key: 'occasions', value: slug, label: found ? found.label : slug });
    });
    if (filters.minPrice > 0 || filters.maxPrice < Infinity) {
      const maxLabel = filters.maxPrice === Infinity ? '+' : `–₹${filters.maxPrice}`;
      chips.push({ key: 'price', label: `₹${filters.minPrice}${maxLabel}/day` });
    }
    if (filters.startDate && filters.endDate) {
      chips.push({
        key: 'dates',
        label: `${filters.startDate} to ${filters.endDate}`,
      });
    }
    return chips;
  }, [filters]);

  const removeChip = (chip) => {
    if (chip.key === 'search') {
      setFilters((prev) => ({ ...prev, search: '' }));
    } else if (chip.key === 'price') {
      setFilters((prev) => ({ ...prev, minPrice: 0, maxPrice: Infinity }));
    } else if (chip.key === 'dates') {
      setFilters((prev) => ({ ...prev, startDate: '', endDate: '' }));
    } else {
      handleToggleArrayFilter(chip.key, chip.value);
    }
  };

  const pageHeading = useMemo(() => {
    if (filters.search) return `Results for "${filters.search}"`;
    if (filters.categories.length === 1) {
      const found = FILTER_OPTIONS.categories.find((c) => c.slug === filters.categories[0]);
      return found ? `${found.label} Collection` : 'Browse Rental Wardrobe';
    }
    if (filters.occasions.length === 1) {
      const found = FILTER_OPTIONS.occasions.find((o) => o.slug === filters.occasions[0]);
      return found ? `${found.label} Edit` : 'Browse Rental Wardrobe';
    }
    return 'Browse Rental Wardrobe';
  }, [filters.search, filters.categories, filters.occasions]);

  return (
    <MainLayout>
      <div className="container-marketplace py-6 sm:py-8">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-charcoal-light mb-4">
          <Link to="/" className="hover:text-forest transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-charcoal font-medium">Browse Wardrobe</span>
        </nav>

        {/* Page Title & Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-charcoal/10">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
              {pageHeading}
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
              Showing <span className="font-semibold text-charcoal">{products.length}</span> of{' '}
              {MOCK_PRODUCTS.length} verified peer-listed outfits
            </p>
          </div>

          {/* Desktop Sort Dropdown */}
          <div className="hidden md:flex items-center gap-2.5">
            <label htmlFor="desktop-sort" className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Sort by:
            </label>
            <select
              id="desktop-sort"
              value={filters.sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-3.5 py-2 bg-white border border-charcoal/15 rounded-lg text-sm font-medium text-charcoal focus:outline-none focus:border-forest"
            >
              {FILTER_OPTIONS.sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Filter + Sort Action Bar */}
        <div className="md:hidden grid grid-cols-2 gap-3 my-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center justify-center gap-2 bg-white border border-charcoal/15 rounded-lg py-2.5 px-4 text-sm font-semibold text-charcoal shadow-sm active:scale-[0.99]"
          >
            <SlidersHorizontal className="w-4 h-4 text-forest" />
            <span>Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}</span>
          </button>

          <div className="relative flex items-center bg-white border border-charcoal/15 rounded-lg shadow-sm">
            <ArrowUpDown className="w-4 h-4 text-forest absolute left-3 pointer-events-none" />
            <select
              aria-label="Sort outfits"
              value={filters.sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-transparent text-sm font-semibold text-charcoal focus:outline-none"
            >
              {FILTER_OPTIONS.sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 my-4">
            {activeChips.map((chip, idx) => (
              <button
                key={`${chip.key}-${chip.value || idx}`}
                type="button"
                onClick={() => removeChip(chip)}
                className="inline-flex items-center gap-1.5 bg-white border border-forest/25 text-forest text-xs font-medium px-3 py-1.5 rounded-full hover:bg-forest hover:text-white transition-colors"
              >
                <span>{chip.label}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            ))}
            <button
              type="button"
              onClick={handleClearAll}
              className="text-xs font-semibold text-charcoal-muted hover:text-forest underline underline-offset-4 ml-1"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Main Content: Left Sidebar + Product Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <FilterSidebar
              filters={filters}
              onToggleArrayFilter={handleToggleArrayFilter}
              onPriceRangeChange={handlePriceRangeChange}
              onDateChange={handleDateChange}
              onClearAll={handleClearAll}
              activeFilterCount={activeChips.length}
            />
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-charcoal/10 overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[3/4] bg-charcoal/10" />
                    <div className="p-4 space-y-2.5">
                      <div className="h-3 bg-charcoal/10 rounded w-1/2" />
                      <div className="h-4 bg-charcoal/10 rounded w-4/5" />
                      <div className="h-4 bg-charcoal/10 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-charcoal/10 p-10 sm:p-14 text-center shadow-card">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest/10 text-forest mb-4">
                  <Sparkles className="w-6 h-6" />
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal">
                  No matching outfits found
                </h2>
                <p className="text-sm text-charcoal-muted mt-2 max-w-md mx-auto">
                  Try removing one or more filters or clearing your date selection to explore more
                  wardrobe listings.
                </p>
                <button type="button" onClick={handleClearAll} className="btn-primary mt-6">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <ProductGrid products={products} />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm ml-auto bg-ivory h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-charcoal/10">
              <h2 className="font-serif text-lg font-bold text-charcoal">Filter Outfits</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-lg text-charcoal hover:bg-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <FilterSidebar
                filters={filters}
                onToggleArrayFilter={handleToggleArrayFilter}
                onPriceRangeChange={handlePriceRangeChange}
                onDateChange={handleDateChange}
                onClearAll={handleClearAll}
                activeFilterCount={activeChips.length}
              />
            </div>

            <div className="p-4 bg-white border-t border-charcoal/10 flex items-center gap-3">
              <button
                type="button"
                onClick={handleClearAll}
                className="btn-secondary flex-1 py-2.5 text-sm"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary flex-1 py-2.5 text-sm"
              >
                Show {products.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
