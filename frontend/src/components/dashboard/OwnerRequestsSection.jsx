import { useState, useEffect, useCallback } from 'react';
import { Inbox, CheckCircle2, XCircle, Loader2, AlertCircle, Clock } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';

const STATUS_LABELS = {
  pending: { label: 'Pending Your Decision', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  accepted: { label: 'Accepted — Awaiting Payment', className: 'bg-forest/10 text-forest border-forest/20' },
  confirmed: { label: 'Confirmed', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  active: { label: 'Active Rental', className: 'bg-forest text-white border-forest' },
  completed: { label: 'Completed', className: 'bg-charcoal/10 text-charcoal border-charcoal/15' },
};

export default function OwnerRequestsSection({ group = 'incoming', emptyTitle, emptyDescription }) {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [rejectingId, setRejectingId] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const loadIncoming = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/rentals/owner/incoming', { params: { group } });
      setRentals(data.rentals || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load rental requests.'));
    } finally {
      setLoading(false);
    }
  }, [group]);

  useEffect(() => {
    loadIncoming();
  }, [loadIncoming]);

  const handleAccept = async (rentalId) => {
    setBusyId(rentalId);
    setError('');
    try {
      await api.patch(`/rentals/${rentalId}/accept`, {});
      await loadIncoming();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to accept rental request.'));
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (rentalId) => {
    if (rejectReason.trim().length < 5) {
      setError('Please provide a rejection reason (at least 5 characters).');
      return;
    }
    setBusyId(rentalId);
    setError('');
    try {
      await api.patch(`/rentals/${rentalId}/reject`, { reason: rejectReason.trim() });
      setRejectingId('');
      setRejectReason('');
      await loadIncoming();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to reject rental request.'));
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-forest mx-auto mb-2" />
        <p className="text-sm text-charcoal-muted">Loading owner requests...</p>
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
            <Inbox className="w-6 h-6" />
          </span>
          <h3 className="font-serif text-xl font-bold text-charcoal">{emptyTitle}</h3>
          <p className="text-sm text-charcoal-muted mt-1.5 max-w-md mx-auto">{emptyDescription}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((rental) => {
            const badge = STATUS_LABELS[rental.status] || STATUS_LABELS.pending;
            const isBusy = busyId === rental._id;

            return (
              <div
                key={rental._id}
                className="bg-white rounded-2xl border border-charcoal/10 p-4 sm:p-5 shadow-card space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-full sm:w-24 aspect-[3/4] rounded-xl overflow-hidden bg-ivory shrink-0">
                    <img
                      src={rental.product?.images?.[0]?.url}
                      alt={rental.product?.title || 'Outfit'}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.className}`}
                      >
                        <Clock className="w-3 h-3" />
                        {badge.label}
                      </span>
                      <span className="text-xs text-charcoal-muted">
                        Renter: <strong className="text-charcoal">{rental.renter?.name}</strong> (
                        {rental.renter?.address?.city || 'India'})
                      </span>
                    </div>

                    <h4 className="font-serif text-lg font-bold text-charcoal">
                      {rental.product?.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-charcoal-muted">
                      Requested Dates:{' '}
                      <strong className="text-charcoal">{rental.startDateStr}</strong> to{' '}
                      <strong className="text-charcoal">{rental.endDateStr}</strong> (
                      {rental.durationDays} {rental.durationDays === 1 ? 'day' : 'days'})
                    </p>

                    {rental.renterNote && (
                      <p className="text-xs text-charcoal-muted bg-ivory px-3 py-2 rounded-lg border border-charcoal/10">
                        <strong>Renter Note:</strong> {rental.renterNote}
                      </p>
                    )}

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
                        <span className="text-charcoal-light block">Total Payable</span>
                        <span className="font-bold text-forest">
                          ₹{Number(rental.totalEstimatedPayableSnapshot).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {rental.status === 'pending' && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAccept(rental._id)}
                          className="btn-primary py-2 px-4 text-xs disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'Processing...' : 'Accept Request'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setRejectingId(rental._id)}
                          className="btn-secondary py-2 px-4 text-xs text-rose-700 border-rose-200 hover:bg-rose-50 disabled:opacity-60"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {rejectingId === rental._id && (
                  <div className="p-3.5 rounded-xl bg-ivory border border-rose-200 space-y-2.5">
                    <label className="block text-xs font-semibold text-charcoal">
                      Reason for Declining (Required, min 5 characters)
                    </label>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g., Outfit is scheduled for dry cleaning on those dates"
                      className="w-full px-3 py-2 bg-white border border-charcoal/15 rounded-lg text-xs focus:outline-none focus:border-forest"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReject(rental._id)}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60"
                      >
                        Confirm Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId('');
                          setRejectReason('');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs text-charcoal-muted hover:bg-white"
                      >
                        Cancel
                      </button>
                    </div>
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
