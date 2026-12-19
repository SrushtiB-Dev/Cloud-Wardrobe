import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Info,
  Plus,
  X,
  Upload,
  Loader2,
  ImagePlus,
} from 'lucide-react';
import { FILTER_OPTIONS } from '../../data/mockProducts';
import api, { getApiErrorMessage } from '../../services/api';

const EMPTY_FORM = {
  title: '',
  categorySlug: 'ethnic-wear',
  gender: 'Women',
  brand: '',
  size: 'M',
  condition: 'Like New',
  description: '',
  pricePerDay: '',
  securityDeposit: '',
  deliveryDetails: 'Pan-India courier / local pickup available',
  deliveryCharge: '0',
  occasionSlug: 'wedding',
  available: true,
  images: [{ url: '', publicId: '' }],
};

function mapListingToForm(listing) {
  if (!listing) return EMPTY_FORM;
  return {
    title: listing.title || '',
    categorySlug: listing.categorySlug || 'ethnic-wear',
    gender: listing.gender || 'Women',
    brand: listing.brand || '',
    size: listing.size || 'M',
    condition: listing.condition || 'Like New',
    description: listing.description || '',
    pricePerDay: String(listing.pricePerDay ?? ''),
    securityDeposit: String(listing.securityDeposit ?? ''),
    deliveryDetails: listing.deliveryDetails || 'Pan-India courier / local pickup available',
    deliveryCharge: String(listing.deliveryCharge ?? '0'),
    occasionSlug: listing.occasionSlug || 'wedding',
    available: listing.available !== undefined ? Boolean(listing.available) : true,
    images:
      listing.images?.length > 0
        ? listing.images.map((img) => ({ url: img.url || '', publicId: img.publicId || '' }))
        : [{ url: '', publicId: '' }],
  };
}

export default function AddListingForm({ editingListing = null, onSuccess, onCancel }) {
  const [form, setForm] = useState(() => mapListingToForm(editingListing));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    setForm(mapListingToForm(editingListing));
    setError('');
    setSuccess('');
  }, [editingListing]);

  const isEditing = Boolean(editingListing);
  const isApprovedEdit = editingListing?.approvalStatus === 'approved';

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUrlChange = (index, value) => {
    setForm((prev) => {
      const next = [...prev.images];
      next[index] = { url: value, publicId: '' };
      return { ...prev, images: next };
    });
  };

  const addImageField = () => {
    if (form.images.length >= 5) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, { url: '', publicId: '' }] }));
  };

  const removeImageField = (index) => {
    if (form.images.length <= 1) {
      setForm((prev) => ({ ...prev, images: [{ url: '', publicId: '' }] }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError('');

    const existingFilled = form.images.filter((img) => img.url.trim().length > 0);
    if (existingFilled.length + files.length > 5) {
      setError('You can attach at most 5 images per listing.');
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));

    setUploading(true);
    setUploadProgress(0);
    try {
      const { data } = await api.post('/products/upload-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      const uploaded = (data.images || []).map((img) => ({
        url: img.url,
        publicId: img.publicId || '',
      }));
      const merged = [...existingFilled, ...uploaded].slice(0, 5);
      setForm((prev) => ({
        ...prev,
        images: merged.length ? merged : [{ url: '', publicId: '' }],
      }));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to upload images to Cloudinary.'));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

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
    if (form.securityDeposit === '' || Number(form.securityDeposit) < 0) {
      setError('Please specify a valid refundable security deposit.');
      return;
    }
    const validImages = form.images
      .map((img) => ({ url: img.url.trim(), publicId: img.publicId || '' }))
      .filter((img) => img.url.length > 0);
    if (validImages.length === 0) {
      setError('Please upload or provide at least one product image.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      categorySlug: form.categorySlug,
      gender: form.gender,
      brand: form.brand.trim(),
      size: form.size,
      condition: form.condition,
      occasionSlug: form.occasionSlug,
      description: form.description.trim(),
      pricePerDay: Number(form.pricePerDay),
      securityDeposit: Number(form.securityDeposit),
      deliveryCharge: Number(form.deliveryCharge || 0),
      deliveryDetails: form.deliveryDetails.trim(),
      available: form.available,
      images: validImages,
    };

    setSubmitting(true);
    try {
      let response;
      if (isEditing) {
        response = await api.patch(`/products/my/${editingListing._id}`, payload);
      } else {
        response = await api.post('/products', payload);
      }

      setSuccess(response.data.message || 'Listing saved successfully.');
      if (!isEditing) {
        setForm(EMPTY_FORM);
      }
      if (onSuccess) {
        onSuccess(response.data.listing);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save clothing listing.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-5 sm:p-7 space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold-dark">
              {isEditing ? 'Update Listing' : 'New Wardrobe Listing'}
            </span>
            <h2 className="font-serif text-2xl font-bold text-charcoal mt-0.5">
              {isEditing ? `Edit "${editingListing.title}"` : 'List Your Clothing for Rent'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-forest/10 text-forest text-xs font-semibold px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            Admin Approval Required
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-ivory border border-gold/30 text-xs sm:text-sm text-charcoal-muted flex items-start gap-2.5">
          <Info className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
          <span>
            {isApprovedEdit
              ? 'Editing major fields on an approved listing creates a Pending Revision. Your currently approved listing remains live until an Admin reviews the proposed changes.'
              : 'Every new or resubmitted listing starts as Pending Approval and is reviewed by an Admin before appearing publicly.'}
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

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg bg-forest/10 border border-forest/20 px-4 py-3 text-xs sm:text-sm text-forest"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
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
              value={form.categorySlug}
              onChange={handleChange('categorySlug')}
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
              value={form.occasionSlug}
              onChange={handleChange('occasionSlug')}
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

        {/* Product Images (Cloudinary Upload + URL Fallback) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-forest" />
              Product Images (1–5 images) *
            </label>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-forest hover:bg-forest-dark px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{uploading ? `Uploading ${uploadProgress}%` : 'Upload Files'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {form.images.length < 5 && (
                <button
                  type="button"
                  onClick={addImageField}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold-dark"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add URL
                </button>
              )}
            </div>
          </div>

          {form.images.map((img, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="url"
                value={img.url}
                onChange={(e) => handleImageUrlChange(idx, e.target.value)}
                placeholder={`Image URL ${idx + 1}`}
                className="flex-1 px-3.5 py-2 bg-ivory border border-charcoal/15 rounded-lg text-sm focus:outline-none focus:border-forest"
              />
              <button
                type="button"
                onClick={() => removeImageField(idx)}
                aria-label="Remove image field"
                className="p-2 rounded-lg text-charcoal-light hover:text-rose-600"
              >
                <X className="w-4 h-4" />
              </button>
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

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting || uploading}
            className="btn-primary px-6 py-3 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isApprovedEdit ? 'Submitting Revision...' : 'Submitting Listing...'}
              </>
            ) : (
              <span>
                {isApprovedEdit
                  ? 'Submit Revision for Approval'
                  : isEditing
                  ? 'Save & Submit for Approval'
                  : 'Submit Listing for Approval'}
              </span>
            )}
          </button>

          {isEditing && onCancel && (
            <button type="button" onClick={onCancel} className="btn-secondary px-5 py-3">
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
