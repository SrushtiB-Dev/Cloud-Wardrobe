import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ExternalLink, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export default function WishlistSection() {
  const { wishlistItems, loadingWishlist, removeFromWishlist } = useShop();
  const [removingId, setRemovingId] = useState('');

  const handleRemove = async (productId) => {
    setRemovingId(productId);
    try {
      await removeFromWishlist(productId);
    } finally {
      setRemovingId('');
    }
  };

  if (loadingWishlist) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-forest mx-auto mb-2" />
        <p className="text-sm text-charcoal-muted">Loading your saved wardrobe...</p>
      </div>
    );
  }

  if (!wishlistItems.length) {
    return (
      <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center shadow-card">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest/10 text-forest mb-3">
          <Heart className="w-6 h-6" />
        </span>
        <h3 className="font-serif text-xl font-bold text-charcoal">Your Wishlist is Empty</h3>
        <p className="text-sm text-charcoal-muted mt-1.5 max-w-md mx-auto">
          Save outfits you love while browsing so you can compare styles and book dates later.
        </p>
        <Link to="/products" className="btn-primary mt-5">
          Explore Outfits
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {wishlistItems.map(({ productId, product }) => (
        <div
          key={productId}
          className="bg-white rounded-xl border border-charcoal/10 overflow-hidden shadow-card flex flex-col"
        >
          <Link to={`/products/${productId}`} className="relative aspect-[4/3] bg-ivory overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
            />
            <span
              className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                product.available ? 'bg-white/95 text-forest' : 'bg-charcoal/90 text-ivory'
              }`}
            >
              {product.available ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> Available
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-gold" /> Booked
                </>
              )}
            </span>
          </Link>

          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-charcoal-light font-semibold">
                {product.category} • Size {product.size}
              </p>
              <Link to={`/products/${productId}`}>
                <h4 className="font-semibold text-charcoal hover:text-forest transition-colors mt-1 line-clamp-1">
                  {product.name}
                </h4>
              </Link>
              <p className="text-sm font-bold text-forest mt-1">
                ₹{product.pricePerDay.toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal text-charcoal-light">/ day</span>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-charcoal/10">
              <Link
                to={`/products/${productId}`}
                className="btn-primary flex-1 py-2 text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Details
              </Link>
              <button
                type="button"
                disabled={removingId === productId}
                onClick={() => handleRemove(productId)}
                aria-label={`Remove ${product.name} from wishlist`}
                className="p-2 rounded-lg border border-charcoal/15 text-charcoal-muted hover:text-rose-600 hover:border-rose-200 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
