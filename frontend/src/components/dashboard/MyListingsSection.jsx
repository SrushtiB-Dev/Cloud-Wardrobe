import { useState, useEffect, useCallback } from 'react';
import {
  Shirt,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  PlusCircle,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import AddListingForm from './AddListingForm';

const STATUS_BADGE = {
  pending: {
    label: 'Pending Approval',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Clock,
  },
  approved: {
    label: 'Approved & Live',
    className: 'bg-forest/10 text-forest border-forest/20',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: XCircle,
  },
  unavailable: {
    label: 'Temporarily Unavailable',
    className: 'bg-charcoal/10 text-charcoal border-charcoal/15',
    icon: EyeOff,
  },
};

export default function MyListingsSection({
  statusFilter = 'all',
  onAddNewClick,
  onListingsLoaded,
}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [editingListing, setEditingListing] = useState(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState('');

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products/my/listings', {
        params: { status: statusFilter },
      });
      const list = data.listings || [];
      setListings(list);
      if (statusFilter === 'all' && onListingsLoaded) {
        onListingsLoaded(list.length);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your clothing listings.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, onListingsLoaded]);

  useEffect(() => {
    setEditingListing(null);
    loadListings();
  }, [loadListings]);

  const handleToggleAvailability = async (listing) => {
    setBusyId(listing._id);
    setError('');
    try {
      await api.patch(`/products/my/${listing._id}/availability`, {
        available: !listing.available,
      });
      await loadListings();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update availability.'));
    } finally {
      setBusyId('');
    }
  };

  const handleArchive = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await api.delete(`/products/my/${id}`);
      setConfirmArchiveId('');
      await loadListings();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to archive listing.'));
    } finally {
      setBusyId('');
    }
  };

  if (editingListing) {
    return (
      <AddListingForm
        editingListing={editingListing}
        onSuccess={() => {
          setEditingListing(null);
          loadListings();
        }}
        onCancel={() => setEditingListing(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-forest mx-auto mb-2" />
        <p className="text-sm text-charcoal-muted">Loading your listings...</p>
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

      {!listings.length ? (
        <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center shadow-card">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest/10 text-forest mb-3">
            <Shirt className="w-6 h-6" />
          </span>
          <h3 className="font-serif text-xl font-bold text-charcoal">No Listings Found</h3>
          <p className="text-sm text-charcoal-muted mt-1.5 max-w-md mx-auto">
            {statusFilter === 'all'
              ? 'List your designer or occasion outfits to start earning 90% on every rental.'
              : 'No outfits match this listing status right now.'}
          </p>
          {onAddNewClick && (
            <button type="button" onClick={onAddNewClick} className="btn-primary mt-5">
              <PlusCircle className="w-4 h-4" />
              Add New Listing
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => {
            const badge = STATUS_BADGE[item.listingStatus] || STATUS_BADGE.pending;
            const StatusIcon = badge.icon;
            const isBusy = busyId === item._id;

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-charcoal/10 p-4 sm:p-5 shadow-card flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-28 aspect-[3/4] rounded-xl overflow-hidden bg-ivory shrink-0">
                  <img
                    src={item.images?.[0]?.url}
                    alt={item.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.className}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {badge.label}
                      </span>

                      {item.hasPendingRevision && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gold/20 text-charcoal border border-gold/40">
                          <Clock className="w-3 h-3 text-gold-dark" />
                          Pending Revision
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-lg font-bold text-charcoal">{item.title}</h3>
                    <p className="text-xs text-charcoal-muted mt-0.5">
                      {item.category} • Size {item.size} • {item.condition} • ₹
                      {Number(item.pricePerDay).toLocaleString('en-IN')}/day (Deposit ₹
                      {Number(item.securityDeposit).toLocaleString('en-IN')})
                    </p>

                    {item.listingStatus === 'rejected' && item.adminRemarks && (
                      <div className="mt-2.5 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                        <strong>Admin Rejection Reason:</strong> {item.adminRemarks}
                      </div>
                    )}

                    {item.pendingRevision?.status === 'rejected' &&
                      item.pendingRevision?.adminRemarks && (
                        <div className="mt-2.5 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                          <strong>Last Revision Rejected:</strong>{' '}
                          {item.pendingRevision.adminRemarks} (Your approved listing remains live.)
                        </div>
                      )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-charcoal/10">
                    <button
                      type="button"
                      disabled={isBusy || item.hasPendingRevision}
                      onClick={() => setEditingListing(item)}
                      className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      {item.listingStatus === 'rejected'
                        ? 'Fix & Resubmit'
                        : item.approvalStatus === 'approved'
                        ? 'Propose Edit'
                        : 'Edit'}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleAvailability(item)}
                      className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-50"
                    >
                      {item.available ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          Mark Unavailable
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          Reactivate
                        </>
                      )}
                    </button>

                    {confirmArchiveId === item._id ? (
                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleArchive(item._id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                        >
                          Confirm Archive
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmArchiveId('')}
                          className="px-2.5 py-1.5 rounded-lg text-xs text-charcoal-muted hover:bg-ivory"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmArchiveId(item._id)}
                        className="ml-auto p-1.5 rounded-lg text-charcoal-light hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        aria-label="Archive listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
