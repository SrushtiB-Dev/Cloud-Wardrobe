import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  CreditCard,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';

const STATUS_STYLES = {
  pending: {
    label: 'Pending Owner Approval',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  accepted: {
    label: 'Accepted — Awaiting Payment',
    className: 'bg-forest/10 text-forest border-forest/20',
  },
  confirmed: {
    label: 'Confirmed',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  active: {
    label: 'Active Rental',
    className: 'bg-forest text-white border-forest',
  },
  completed: {
    label: 'Completed',
    className: 'bg-charcoal/10 text-charcoal border-charcoal/15',
  },
  rejected: {
    label: 'Declined by Owner',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-charcoal/10 text-charcoal-muted border-charcoal/15',
  },
};

export default function RentalsSection({ group = 'requests', emptyTitle, emptyDescription }) {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadRentals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/rentals/my', { params: { group } });
      setRentals(data.rentals || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your rentals.'));
    } finally {
      setLoading(false);
    }
  }, [group]);

  useEffect(() => {
    loadRentals();
  }, [loadRentals]);

  const handleCancel = async (rentalId) => {
    setBusyId(rentalId);
    setError('');
    try {
      await api.patch(`/rentals/${rentalId}/cancel`, {
        reason: cancelReason.trim() || 'Cancelled by renter',
      });
      setCancellingId('');
      setCancelReason('');
      await loadRentals();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel rental request.'));
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-forest mx-auto mb-2" />
        <p className="text-sm text-charcoal-muted">Loading your rentals...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!rentals.length ? (
        <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center shadow-card">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest/10 text-forest mb-3">
            <Calendar className="w-6 h-6" />
          </span>
          <h3 className="font-serif text-xl font-bold text-charcoal">{emptyTitle}</h3>
          <p className="text-sm text-charcoal-muted mt-1.5 max-w-md mx-auto">{emptyDescription}</p>
          <Link to="/products" className="btn-primary mt-5">
            Browse Outfits
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((rental) => {
            const badge = STATUS_STYLES[rental.status] || STATUS_STYLES.pending;
            const canCancel = rental.status === 'pending' || rental.status === 'accepted';
            const isExpanded = expandedId === rental._id;

            return (
              <div
                key={rental._id}
                className="bg-white rounded-2xl border border-charcoal/10 p-4 sm:p-5 shadow-card space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to={`/products/${rental.product?._id}`}
                    className="w-full sm:w-24 aspect-[3/4] rounded-xl overflow-hidden bg-ivory shrink-0"
                  >
                    <img
                      src={rental.product?.images?.[0]?.url}
                      alt={rental.product?.title || 'Outfit'}
                      className="w-full h-full object-cover object-center"
                    />
                  </Link>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs text-charcoal-muted">
                        Owner: <strong className="text-charcoal">{rental.owner?.name}</strong> (
                        {rental.owner?.address?.city || 'India'})
                      </span>
                    </div>

                    <Link to={`/products/${rental.product?._id}`}>
                      <h4 className="font-serif text-lg font-bold text-charcoal hover:text-forest transition-colors">
                        {rental.product?.title || 'Outfit Listing'}
                      </h4>
                    </Link>

                    <p className="text-xs sm:text-sm text-charcoal-muted">
                      Dates: <strong className="text-charcoal">{rental.startDateStr}</strong> to{' '}
                      <strong className="text-charcoal">{rental.endDateStr}</strong> (
                      {rental.durationDays} {rental.durationDays === 1 ? 'day' : 'days'})
                    </p>

                    {/* Financial Snapshot Breakdown */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-charcoal/10 text-xs">
                      <div>
                        <span className="text-charcoal-light block">Rental Charges</span>
                        <span className="font-semibold text-charcoal">
                          ₹{Number(rental.rentalChargesSnapshot).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-charcoal-light block">Security Deposit</span>
                        <span className="font-semibold text-charcoal">
                          ₹{Number(rental.securityDepositSnapshot).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-charcoal-light block">Delivery</span>
                        <span className="font-semibold text-charcoal">
                          {rental.deliveryChargeSnapshot > 0
                            ? `₹${Number(rental.deliveryChargeSnapshot).toLocaleString('en-IN')}`
                            : 'Free'}
                        </span>
                      </div>
                      <div>
                        <span className="text-charcoal-light block">Estimated Total</span>
                        <span className="font-bold text-forest">
                          ₹{Number(rental.totalEstimatedPayableSnapshot).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {rental.status === 'accepted' && (
                      <div className="p-2.5 rounded-lg bg-forest/10 border border-forest/20 text-xs text-forest flex items-center gap-2">
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span>
                          Owner accepted your request! Razorpay payment confirmation will be enabled
                          in Phase 7.
                        </span>
                      </div>
                    )}

                    {rental.status === 'rejected' && rental.ownerResponse?.reason && (
                      <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong>Decline Reason:</strong> {rental.ownerResponse.reason}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? '' : rental._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold-dark"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" /> Hide Timeline
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" /> View Status Timeline
                          </>
                        )}
                      </button>

                      {canCancel && cancellingId !== rental._id && (
                        <button
                          type="button"
                          onClick={() => setCancellingId(rental._id)}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Cancel Request
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Cancel Confirmation */}
                {cancellingId === rental._id && (
                  <div className="p-3.5 rounded-xl bg-ivory border border-charcoal/15 space-y-2.5">
                    <label className="block text-xs font-semibold text-charcoal">
                      Cancellation Reason (Optional)
                    </label>
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="e.g., Plans changed"
                      className="w-full px-3 py-2 bg-white border border-charcoal/15 rounded-lg text-xs focus:outline-none focus:border-forest"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === rental._id}
                        onClick={() => handleCancel(rental._id)}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60"
                      >
                        {busyId === rental._id ? 'Cancelling...' : 'Confirm Cancellation'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCancellingId('');
                          setCancelReason('');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs text-charcoal-muted hover:bg-white"
                      >
                        Keep Request
                      </button>
                    </div>
                  </div>
                )}

                {/* Status Timeline */}
                {isExpanded && (
                  <div className="pt-3 border-t border-charcoal/10 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-charcoal-light">
                      Booking Timeline
                    </p>
                    <ul className="space-y-1.5 text-xs">
                      {(rental.statusHistory || []).map((entry, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-charcoal-muted">
                          <CheckCircle2 className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                          <span>
                            <strong className="uppercase text-charcoal">{entry.status}</strong> (
                            {entry.role}) — {entry.note}{' '}
                            <span className="text-charcoal-light">
                              • {new Date(entry.changedAt).toLocaleString()}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
