import { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle, Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';

export default function ProfileEditor({ onClose }) {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    profileImage: user?.profileImage || '',
    line1: user?.address?.line1 || '',
    line2: user?.address?.line2 || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        profileImage: form.profileImage.trim(),
        address: {
          line1: form.line1.trim(),
          line2: form.line2.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim() || 'India',
        },
      });
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-5 sm:p-6">
      <div className="flex items-center justify-between pb-4 border-b border-charcoal/10 mb-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-charcoal">Edit Customer Profile</h2>
          <p className="text-xs text-charcoal-muted mt-0.5">
            Update your contact and delivery address details. Email and role cannot be changed here.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="p-1.5 rounded-lg text-charcoal-light hover:text-charcoal hover:bg-ivory"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-lg bg-forest/10 border border-forest/20 px-3.5 py-2.5 text-xs sm:text-sm text-forest"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-charcoal mb-1">
              Full Name *
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={form.name}
              onChange={handleChange('name')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-charcoal mb-1">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={form.phone}
              onChange={handleChange('phone')}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-image" className="block text-xs font-semibold text-charcoal mb-1">
            Profile Image URL (Optional Placeholder)
          </label>
          <input
            id="prof-image"
            type="url"
            value={form.profileImage}
            onChange={handleChange('profileImage')}
            placeholder="https://example.com/avatar.jpg (Cloudinary upload coming in a later phase)"
            className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-line1" className="block text-xs font-semibold text-charcoal mb-1">
              Address Line 1
            </label>
            <input
              id="prof-line1"
              type="text"
              value={form.line1}
              onChange={handleChange('line1')}
              placeholder="Flat / Street"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
          <div>
            <label htmlFor="prof-line2" className="block text-xs font-semibold text-charcoal mb-1">
              Address Line 2
            </label>
            <input
              id="prof-line2"
              type="text"
              value={form.line2}
              onChange={handleChange('line2')}
              placeholder="Area / Landmark"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-city" className="block text-xs font-semibold text-charcoal mb-1">
              City
            </label>
            <input
              id="prof-city"
              type="text"
              value={form.city}
              onChange={handleChange('city')}
              placeholder="Mumbai"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
          <div>
            <label htmlFor="prof-state" className="block text-xs font-semibold text-charcoal mb-1">
              State
            </label>
            <input
              id="prof-state"
              type="text"
              value={form.state}
              onChange={handleChange('state')}
              placeholder="Maharashtra"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
          <div>
            <label htmlFor="prof-pin" className="block text-xs font-semibold text-charcoal mb-1">
              Postal Code
            </label>
            <input
              id="prof-pin"
              type="text"
              value={form.postalCode}
              onChange={handleChange('postalCode')}
              placeholder="400001"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {onClose && (
            <button type="button" onClick={onClose} className="btn-secondary text-sm">
              Cancel
            </button>
          )}
          <button type="submit" disabled={submitting} className="btn-primary text-sm disabled:opacity-60">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
