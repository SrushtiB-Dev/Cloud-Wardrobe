import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { getApiErrorMessage } from '../../services/api';

export default function CartSection() {
  const { cartItems, cartSummary, loadingCart, updateCartDates, removeFromCart } = useShop();
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const todayStr = new Date().toISOString().split('T')[0];

  const handleDateChange = async (item, field, value) => {
    const nextStart = field === 'startDate' ? value : item.startDate;
    const nextEnd = field === 'endDate' ? value : item.endDate;

    setFeedback({ type: '', message: '' });
    if (!nextStart || !nextEnd) return;

    if (new Date(nextEnd) < new Date(nextStart)) {
      setFeedback({
        type: 'error',
        message: 'Return date must be on or after the start date.',
      });
      return;
    }

    setBusyId(item.productId);
    try {
      await updateCartDates({
        productId: item.productId,
        startDate: nextStart,
        endDate: nextEnd,
      });
      setFeedback({ type: 'success', message: 'Rental dates updated.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Unable to update rental dates.'),
      });
    } finally {
      setBusyId('');
    }
  };

  const handleRemove = async (productId) => {
    setFeedback({ type: '', message: '' });
    setBusyId(productId);
    try {
      await removeFromCart(productId);
    } finally {
      setBusyId('');
    }
  };

  if (loadingCart) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-forest mx-auto mb-2" />
        <p className="text-sm text-charcoal-muted">Loading your rental cart...</p>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center shadow-card">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest/10 text-forest mb-3">
          <ShoppingBag className="w-6 h-6" />
        </span>
        <h3 className="font-serif text-xl font-bold text-charcoal">Your Rental Cart is Empty</h3>
        <p className="text-sm text-charcoal-muted mt-1.5 max-w-md mx-auto">
          Select an outfit and choose your rental dates to preview estimated charges and refundable
          security deposits here.
        </p>
        <Link to="/products" className="btn-primary mt-5">
          Browse Outfits
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {feedback.message && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm border ${
            feedback.type === 'success'
              ? 'bg-forest/10 border-forest/20 text-forest'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.productId}
              className="bg-white rounded-xl border border-charcoal/10 p-4 sm:p-5 shadow-card flex flex-col sm:flex-row gap-4"
            >
              <Link
                to={`/products/${item.productId}`}
                className="w-full sm:w-28 aspect-[3/4] rounded-lg overflow-hidden bg-ivory shrink-0"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-full h-full object-cover object-center"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-charcoal-light font-semibold">
                      {item.product.category} • Size {item.product.size} • {item.product.condition}
                    </p>
                    <Link to={`/products/${item.productId}`}>
                      <h4 className="font-serif text-lg font-bold text-charcoal hover:text-forest transition-colors mt-0.5">
                        {item.product.name}
                      </h4>
                    </Link>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === item.productId}
                    onClick={() => handleRemove(item.productId)}
                    aria-label={`Remove ${item.product.name}`}
                    className="p-2 rounded-lg text-charcoal-light hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Editable Rental Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal-muted mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={item.startDate}
                      disabled={busyId === item.productId}
                      onChange={(e) => handleDateChange(item, 'startDate', e.target.value)}
                      className="w-full px-3 py-2 bg-ivory border border-charcoal/15 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal-muted mb-1">
                      Return Date
                    </label>
                    <input
                      type="date"
                      min={item.startDate || todayStr}
                      value={item.endDate}
                      disabled={busyId === item.productId}
                      onChange={(e) => handleDateChange(item, 'endDate', e.target.value)}
                      className="w-full px-3 py-2 bg-ivory border border-charcoal/15 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                {/* Item Breakdown */}
                <div className="pt-3 border-t border-charcoal/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-charcoal-light block">Duration</span>
                    <span className="font-semibold text-charcoal">
                      {item.days} {item.days === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-light block">Rental Charges</span>
                    <span className="font-semibold text-charcoal">
                      ₹{item.pricing.rentalCharges.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-light block">Deposit (Refundable)</span>
                    <span className="font-semibold text-charcoal">
                      ₹{item.pricing.securityDeposit.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-light block">Delivery</span>
                    <span className="font-semibold text-charcoal">
                      {item.pricing.deliveryCharge > 0
                        ? `₹${item.pricing.deliveryCharge.toLocaleString('en-IN')}`
                        : 'Free'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Estimated Summary */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-charcoal/10 p-5 sm:p-6 shadow-card space-y-4 sticky top-24">
          <h3 className="font-serif text-xl font-bold text-charcoal">Estimated Cart Summary</h3>

          <div className="space-y-2.5 text-sm pt-2 border-t border-charcoal/10">
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Estimated Rental Charges</span>
              <span className="font-semibold text-charcoal">
                ₹{cartSummary.totalRentalCharges.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Refundable Security Deposit</span>
              <span className="font-semibold text-charcoal">
                ₹{cartSummary.totalSecurityDeposit.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Delivery Charges</span>
              <span className="font-semibold text-charcoal">
                {cartSummary.totalDeliveryCharges > 0
                  ? `₹${cartSummary.totalDeliveryCharges.toLocaleString('en-IN')}`
                  : 'Free'}
              </span>
            </div>
            <div className="pt-3 border-t border-charcoal/10 flex justify-between text-base font-bold text-forest">
              <span>Estimated Total Payable</span>
              <span>₹{cartSummary.estimatedTotalPayable.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-ivory border border-gold/30 text-xs text-charcoal-muted flex items-start gap-2">
            <Info className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
            <span>
              Your cart is not a confirmed booking. Checkout, rental creation, and Razorpay payment
              verification will be enabled in Phases 5–6.
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-charcoal-muted">
            <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
            <span>Security deposits are kept separate and refunded after return inspection.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
