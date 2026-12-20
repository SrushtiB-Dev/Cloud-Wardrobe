import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Heart,
  ShieldCheck,
  Truck,
  Calendar,
  Star,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  X,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import ProductGrid from '../components/product/ProductGrid';
import { fetchProductById, isProductAvailableForDates } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import api, { getApiErrorMessage } from '../services/api';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isCustomer } = useAuth();
  const { isInWishlist, toggleWishlist, addToCart } = useShop();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [cartFeedback, setCartFeedback] = useState({ type: '', message: '' });
  const [addingToCart, setAddingToCart] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestFeedback, setRequestFeedback] = useState({ type: '', message: '' });

  const wishlisted = product ? isInWishlist(product.id) : false;

  const handleToggleWishlist = async () => {
    if (!isAuthenticated || !isCustomer) {
      navigate('/login');
      return;
    }
    if (!product) return;
    await toggleWishlist(product.id);
  };

  const handleAddToCart = async () => {
    setCartFeedback({ type: '', message: '' });
    if (!isAuthenticated || !isCustomer) {
      navigate('/login');
      return;
    }
    if (!startDate || !endDate) {
      setCartFeedback({ type: 'error', message: 'Please select rental start and return dates.' });
      return;
    }
    setAddingToCart(true);
    try {
      await addToCart({ productId: product.id, startDate, endDate });
      setCartFeedback({ type: 'success', message: 'Added to your rental cart!' });
    } catch (err) {
      setCartFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Unable to add item to cart.'),
      });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleRequestRental = async () => {
    setRequestFeedback({ type: '', message: '' });
    if (!isAuthenticated || !isCustomer) {
      navigate('/login');
      return;
    }
    if (!startDate || !endDate) {
      setRequestFeedback({ type: 'error', message: 'Please select rental start and return dates.' });
      return;
    }
    if (String(product.id).startsWith('cw-')) {
      setRequestFeedback({
        type: 'error',
        message: 'Sample catalog outfits cannot be booked. Please submit a request on a database-approved listing.',
      });
      return;
    }
    setSubmittingRequest(true);
    try {
      const { data } = await api.post('/rentals', {
        productId: product.id,
        startDate,
        endDate,
      });
      setRequestFeedback({
        type: 'success',
        message: data.message || 'Rental request sent to the owner!',
      });
    } catch (err) {
      setRequestFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Unable to submit rental request.'),
      });
    } finally {
      setSubmittingRequest(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedImgIdx(0);
    setStartDate('');
    setEndDate('');
    setBookingModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchProductById(id).then((res) => {
      if (!active) return;
      if (res) {
        setProduct(res.product);
        setRelatedProducts(res.related);
      } else {
        setProduct(null);
        setRelatedProducts([]);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id]);

  // Calculate rental days and price breakdown
  const rentalSummary = useMemo(() => {
    if (!product) return null;

    let days = 1;
    let dateError = '';
    let isAvailable = product.available;

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start) {
        dateError = 'Return date must be on or after the start date.';
        isAvailable = false;
      } else {
        const diffMs = end.getTime() - start.getTime();
        days = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
        isAvailable = isProductAvailableForDates(product, startDate, endDate);
        if (!isAvailable) {
          dateError = 'Selected dates overlap with an existing booking.';
        }
      }
    }

    const rentalCharges = product.pricePerDay * days;
    const securityDeposit = product.securityDeposit || 0;
    const deliveryCharge = product.deliveryCharge || 0;
    const totalPayable = rentalCharges + securityDeposit + deliveryCharge;

    return {
      days,
      rentalCharges,
      securityDeposit,
      deliveryCharge,
      totalPayable,
      dateError,
      isAvailable,
    };
  }, [product, startDate, endDate]);

  if (loading) {
    return (
      <MainLayout>
        <div className="container-marketplace py-10 animate-pulse">
          <div className="h-4 bg-charcoal/10 rounded w-56 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 aspect-[3/4] bg-charcoal/10 rounded-2xl" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-8 bg-charcoal/10 rounded w-3/4" />
              <div className="h-5 bg-charcoal/10 rounded w-1/3" />
              <div className="h-24 bg-charcoal/10 rounded" />
              <div className="h-48 bg-charcoal/10 rounded" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!product) {
    return (
      <MainLayout>
        <div className="container-marketplace py-16 max-w-xl text-center">
          <div className="bg-white rounded-2xl border border-charcoal/10 p-10 shadow-card">
            <AlertCircle className="w-10 h-10 text-gold-dark mx-auto mb-3" />
            <h1 className="font-serif text-2xl font-bold text-charcoal">Outfit Not Found</h1>
            <p className="text-sm text-charcoal-muted mt-2">
              This listing may have been removed or is currently unavailable.
            </p>
            <Link to="/products" className="btn-primary mt-6">
              Browse All Outfits
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const gallery = product.images?.length ? product.images : [product.image || FALLBACK_IMAGE];
  const currentImg = gallery[selectedImgIdx] || FALLBACK_IMAGE;

  const isOwnListing = Boolean(user && product?.owner?.id && user.id === product.owner.id);

  const canRent =
    !isOwnListing &&
    Boolean(startDate && endDate) &&
    rentalSummary.isAvailable &&
    !rentalSummary.dateError;

  return (
    <MainLayout>
      <div className="container-marketplace py-6 sm:py-10">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-charcoal-light mb-6"
        >
          <Link to="/" className="hover:text-forest transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/products" className="hover:text-forest transition-colors">
            Browse Wardrobe
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to={`/products?category=${product.categorySlug}`}
            className="hover:text-forest transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-charcoal font-medium truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-white border border-charcoal/10 shadow-card">
              <img
                src={currentImg}
                alt={`${product.name} view ${selectedImgIdx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="w-full h-full object-cover object-center"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setSelectedImgIdx((i) => (i - 1 + gallery.length) % gallery.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-charcoal flex items-center justify-center shadow hover:bg-white transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setSelectedImgIdx((i) => (i + 1) % gallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-charcoal flex items-center justify-center shadow hover:bg-white transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                      idx === selectedImgIdx
                        ? 'border-forest ring-2 ring-gold/40'
                        : 'border-charcoal/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info, Date Picker, Price Breakdown & Owner */}
          <div className="lg:col-span-6 space-y-6">
            {/* Header Info */}
            <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  {product.category} • {product.occasion}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    product.available
                      ? 'bg-forest/10 text-forest'
                      : 'bg-charcoal/10 text-charcoal'
                  }`}
                >
                  {product.available ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Available for Rent
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5 text-gold-dark" />
                      Currently Booked
                    </>
                  )}
                </span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal leading-tight">
                {product.name}
              </h1>

              {product.brand && (
                <p className="text-sm text-charcoal-muted mt-1">
                  Brand / Label: <span className="font-medium text-charcoal">{product.brand}</span>
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-baseline gap-2">
                <span className="text-3xl font-bold text-forest">
                  ₹{product.pricePerDay.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-charcoal-light">per day</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-ivory border border-charcoal/10 font-semibold text-charcoal">
                  Size: {product.size}
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-ivory border border-charcoal/10 font-semibold text-charcoal">
                  Condition: {product.condition}
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-ivory border border-charcoal/10 font-semibold text-charcoal">
                  Gender: {product.gender}
                </span>
              </div>

              <p className="mt-4 text-sm text-charcoal-muted leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Rental Dates & Price Breakdown */}
            <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-card space-y-5">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-forest" />
                <h2 className="font-serif text-lg font-bold text-charcoal">
                  Select Rental Dates
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="rental-start"
                    className="block text-xs font-semibold text-charcoal-muted mb-1"
                  >
                    Start Date
                  </label>
                  <input
                    id="rental-start"
                    type="date"
                    min={todayStr}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rental-end"
                    className="block text-xs font-semibold text-charcoal-muted mb-1"
                  >
                    Return Date
                  </label>
                  <input
                    id="rental-end"
                    type="date"
                    min={startDate || todayStr}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {rentalSummary.dateError && (
                <div className="flex items-center gap-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{rentalSummary.dateError}</span>
                </div>
              )}

              {startDate && endDate && !rentalSummary.dateError && (
                <div className="flex items-center gap-2 text-xs font-medium text-forest bg-forest/10 px-3.5 py-2.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Available for {rentalSummary.days}{' '}
                    {rentalSummary.days === 1 ? 'day' : 'days'} ({startDate} to {endDate})
                  </span>
                </div>
              )}

              {/* Separate Price Breakdown */}
              <div className="pt-4 border-t border-charcoal/10 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-charcoal">
                  <span>
                    Rental Charges (₹{product.pricePerDay.toLocaleString('en-IN')} ×{' '}
                    {rentalSummary.days} {rentalSummary.days === 1 ? 'day' : 'days'})
                  </span>
                  <span className="font-semibold">
                    ₹{rentalSummary.rentalCharges.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between text-charcoal">
                  <span className="flex items-center gap-1.5">
                    Security Deposit
                    <span className="text-[11px] text-forest bg-forest/10 px-2 py-0.5 rounded-full font-medium">
                      Refundable
                    </span>
                  </span>
                  <span className="font-semibold">
                    ₹{rentalSummary.securityDeposit.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between text-charcoal">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-charcoal-light" />
                    Delivery Charge
                  </span>
                  <span className="font-semibold">
                    {rentalSummary.deliveryCharge > 0
                      ? `₹${rentalSummary.deliveryCharge.toLocaleString('en-IN')}`
                      : 'Free'}
                  </span>
                </div>

                <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between text-base font-bold text-forest">
                  <span>Total Payable</span>
                  <span>₹{rentalSummary.totalPayable.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {cartFeedback.message && (
                <div
                  className={`flex items-center justify-between gap-2 text-xs font-medium px-3.5 py-2.5 rounded-lg border ${
                    cartFeedback.type === 'success'
                      ? 'bg-forest/10 border-forest/20 text-forest'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <span>{cartFeedback.message}</span>
                  {cartFeedback.type === 'success' && (
                    <Link to="/cart" className="font-bold underline">
                      View Cart
                    </Link>
                  )}
                </div>
              )}

              {isOwnListing && (
                <div className="flex items-center gap-2 text-xs font-medium text-charcoal bg-ivory border border-gold/40 px-3.5 py-2.5 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-gold-dark shrink-0" />
                  <span>This is your own listing. Customers cannot rent their own outfits.</span>
                </div>
              )}

              {requestFeedback.message && (
                <div
                  className={`flex items-center justify-between gap-2 text-xs font-medium px-3.5 py-2.5 rounded-lg border ${
                    requestFeedback.type === 'success'
                      ? 'bg-forest/10 border-forest/20 text-forest'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <span>{requestFeedback.message}</span>
                  {requestFeedback.type === 'success' && (
                    <Link to="/dashboard?tab=rent&section=my-requests" className="font-bold underline">
                      Track Request
                    </Link>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  disabled={!canRent || submittingRequest}
                  onClick={handleRequestRental}
                  className="btn-primary flex-1 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>
                    {isOwnListing
                      ? 'Your Own Listing'
                      : submittingRequest
                      ? 'Sending Request...'
                      : startDate && endDate
                      ? 'Request Rental'
                      : 'Select Dates to Rent'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!canRent || addingToCart}
                  onClick={handleAddToCart}
                  className="btn-secondary py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addingToCart ? 'Adding...' : 'Add to Cart'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  className="btn-secondary py-3 px-5"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlisted ? 'fill-rose-500 text-rose-500' : 'text-forest'
                    }`}
                  />
                  <span>{wishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-charcoal-muted">
                <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
                <span>
                  Security deposit is 100% refundable upon return inspection.
                </span>
              </div>
            </div>

            {/* Owner Information Card */}
            {product.owner && (
              <div className="bg-white rounded-2xl border border-charcoal/10 p-5 shadow-card flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-forest text-ivory font-serif font-bold text-lg flex items-center justify-center shrink-0">
                    {product.owner.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-charcoal-light font-semibold">
                      Listed by Wardrobe Owner
                    </p>
                    <h3 className="font-serif text-base font-bold text-charcoal">
                      {product.owner.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-muted mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-forest" />
                        {product.owner.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                        {product.owner.rating} ({product.owner.rentalsCompleted} rentals)
                      </span>
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline-block text-[11px] font-medium text-forest bg-ivory px-3 py-1.5 rounded-full border border-charcoal/10">
                  {product.owner.responseTime}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-charcoal/10">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mb-6">
              You May Also Like
            </h2>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </div>

      {/* Phase 2 Booking Summary Preview Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
            onClick={() => setBookingModalOpen(false)}
          />
          <div className="relative z-10 bg-white rounded-2xl border border-charcoal/10 shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal/10">
              <h3 className="font-serif text-xl font-bold text-charcoal">Booking Summary</h3>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="p-1 rounded-lg hover:bg-ivory"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-2.5 text-sm">
              <p className="font-semibold text-charcoal">{product.name}</p>
              <p className="text-charcoal-muted">
                Dates: <span className="font-medium text-charcoal">{startDate}</span> to{' '}
                <span className="font-medium text-charcoal">{endDate}</span> ({rentalSummary.days}{' '}
                {rentalSummary.days === 1 ? 'day' : 'days'})
              </p>
              <p className="text-charcoal-muted">
                Total Payable:{' '}
                <span className="font-bold text-forest">
                  ₹{rentalSummary.totalPayable.toLocaleString('en-IN')}
                </span>
              </p>
              <div className="mt-3 p-3 rounded-lg bg-ivory border border-gold/30 text-xs text-charcoal-muted">
                Payment &amp; Razorpay verification will be connected in Phases 5–6. Your dates and
                price breakdown are validated and ready.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBookingModalOpen(false)}
              className="btn-primary w-full"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
