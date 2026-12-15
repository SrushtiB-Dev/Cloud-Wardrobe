import { useState } from 'react';
import { ShieldCheck, AlertCircle, Info, Plus, X, Upload } from 'lucide-react';
import { FILTER_OPTIONS } from '../../data/mockProducts';

const INITIAL_FORM = {
  title: '',
  category: 'ethnic-wear',
  gender: 'Women',
  brand: '',
  size: 'M',
  condition: 'Like New',
  description: '',
  pricePerDay: '',
  securityDeposit: '',
  deliveryDetails: 'Pan-India courier / local pickup available',
  deliveryCharge: '0',
  occasion: 'wedding',
  available: true,
  imageUrls: [''],
};

export default function AddListingForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [validatedPreview, setValidatedPreview] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setValidatedPreview(false);
  };

  const handleImageChange = (index, value) => {
    setForm((prev) => {
      const next = [...prev.imageUrls];
      next[index] = value;
      return { ...prev, imageUrls: next };
    });
    setValidatedPreview(false);
  };

  const addImageField = () => {
    if (form.imageUrls.length >= 5) return;
    setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, ''] }));
  };

  const removeImageField = (index) => {
    if (form.imageUrls.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setValidatedPreview(false);

    if (form.title.trim().length < 4) {
      setError('Clothing title must be at least 4 characters.');
      return;
    }
    if (form.description.trim().length < 15) {
      setError('Please provide a detailed description (at least 15 characters).');
      return;
    }
    if (!form.pricePerDay || Number(form.pricePerDay) <= 0) {
      setError('Rental price per day must be greater than ₹0.');
      return;
    }
    if (!form.securityDeposit || Number(form.securityDeposit) < 0) {
      setError('Please specify a valid refundable security deposit.');
      return;
    }
    const validImages = form.imageUrls.map((u) => u.trim()).filter(Boolean);
    if (validImages.length === 0) {
      setError('Please add at least one product image URL for preview.');
      return;
    }

    setValidatedPreview(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-5 sm:p-7 space-y-6">
      {/* Header + Admin Approval Notice */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-dark">
              UI Foundation • Phase 4
            </span>
            <h2 className="font-serif text-2xl font-bold text-charcoal mt-0.5">
              List Your Clothing for Rent
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-forest/10 text-forest text-xs font-semibold px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            Requires Admin Approval
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-ivory border border-gold/30 text-xs sm:text-sm text-charcoal-muted flex items-start gap-2.5">
          <Info className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
          <span>
            Every new listing starts as <strong>Pending</strong> and is reviewed by an Admin before
            appearing publicly. Listing database persistence and Cloudinary image uploads will be
            connected in the next phase — this form validates your listing details locally.
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {validatedPreview && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg bg-forest/10 border border-forest/20 px-4 py-3 text-xs sm:text-sm text-forest"
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Listing details validated (UI Foundation).</p>
            <p className="mt-0.5 text-charcoal-muted">
              No listing was saved to the database yet. Full listing submission, Cloudinary uploads,
              and Admin approval workflow will be enabled in the upcoming listing &amp; moderation
              phases.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="list-title" className="block text-xs font-semibold text-charcoal mb-1">
              Clothing Title *
            </label>
            <input
              id="list-title"
              type="text"
              value={form.title}
              onChange={handleChange('title')}
              placeholder="e.g., Emerald Zari Silk Lehenga Set"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="list-cat" className="block text-xs font-semibold text-charcoal mb-1">
              Category *
            </label>
            <select
              id="list-cat"
              value={form.category}
              onChange={handleChange('category')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            >
              {FILTER_OPTIONS.categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-gender" className="block text-xs font-semibold text-charcoal mb-1">
              Gender *
            </label>
            <select
              id="list-gender"
              value={form.gender}
              onChange={handleChange('gender')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            >
              {FILTER_OPTIONS.genders.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-brand" className="block text-xs font-semibold text-charcoal mb-1">
              Brand / Designer (Optional)
            </label>
            <input
              id="list-brand"
              type="text"
              value={form.brand}
              onChange={handleChange('brand')}
              placeholder="e.g., Manyavar, Ekaya, Zara"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="list-occasion" className="block text-xs font-semibold text-charcoal mb-1">
              Occasion *
            </label>
            <select
              id="list-occasion"
              value={form.occasion}
              onChange={handleChange('occasion')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            >
              {FILTER_OPTIONS.occasions.map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-size" className="block text-xs font-semibold text-charcoal mb-1">
              Size *
            </label>
            <select
              id="list-size"
              value={form.size}
              onChange={handleChange('size')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            >
              {FILTER_OPTIONS.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-cond" className="block text-xs font-semibold text-charcoal mb-1">
              Condition *
            </label>
            <select
              id="list-cond"
              value={form.condition}
              onChange={handleChange('condition')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            >
              {FILTER_OPTIONS.conditions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-price" className="block text-xs font-semibold text-charcoal mb-1">
              Rental Price / Day (₹) *
            </label>
            <input
              id="list-price"
              type="number"
              min="1"
              value={form.pricePerDay}
              onChange={handleChange('pricePerDay')}
              placeholder="1200"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="list-deposit" className="block text-xs font-semibold text-charcoal mb-1">
              Refundable Security Deposit (₹) *
            </label>
            <input
              id="list-deposit"
              type="number"
              min="0"
              value={form.securityDeposit}
              onChange={handleChange('securityDeposit')}
              placeholder="2500"
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="list-delivery" className="block text-xs font-semibold text-charcoal mb-1">
              Delivery Details
            </label>
            <input
              id="list-delivery"
              type="text"
              value={form.deliveryDetails}
              onChange={handleChange('deliveryDetails')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="list-del-fee" className="block text-xs font-semibold text-charcoal mb-1">
              Delivery Charge (₹)
            </label>
            <input
              id="list-del-fee"
              type="number"
              min="0"
              value={form.deliveryCharge}
              onChange={handleChange('deliveryCharge')}
              className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        <div>
          <label htmlFor="list-desc" className="block text-xs font-semibold text-charcoal mb-1">
            Description (Fabric, Fit, Care Instructions) *
          </label>
          <textarea
            id="list-desc"
            rows={3}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Describe fabric, measurements, included accessories, and dry-cleaning status..."
            className="w-full px-3.5 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
          />
        </div>

        {/* Product Images */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-forest" />
              Product Image URLs (Up to 5) *
            </label>
            {form.imageUrls.length < 5 && (
              <button
                type="button"
                onClick={addImageField}
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold-dark"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Image
              </button>
            )}
          </div>

          {form.imageUrls.map((url, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => handleImageChange(idx, e.target.value)}
                placeholder={`Image URL ${idx + 1}`}
                className="flex-1 px-3.5 py-2 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
              />
              {form.imageUrls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeImageField(idx)}
                  aria-label="Remove image field"
                  className="p-2 rounded-lg text-charcoal-light hover:text-rose-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
          <input
            type="checkbox"
            checked={form.available}
            onChange={handleChange('available')}
            className="w-4 h-4 rounded accent-forest"
          />
          <span>Mark outfit as immediately available once approved by Admin</span>
        </label>

        <div className="pt-2">
          <button type="submit" className="btn-primary px-6 py-3">
            Validate Listing Details
          </button>
        </div>
      </form>
    </div>
  );
}
