import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isAuthenticated, isCustomer } = useAuth();
  const { isInWishlist, toggleWishlist } = useShop();

  const [imgSrc, setImgSrc] = useState(product.image || product.images?.[0] || FALLBACK_IMAGE);
  const [toggling, setToggling] = useState(false);

  const wishlisted = isInWishlist(product.id);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || !isCustomer) {
      navigate('/login');
      return;
    }
    if (toggling) return;
    setToggling(true);
    try {
      await toggleWishlist(product.id);
    } finally {
      setToggling(false);
    }
  };

  return (
    <article className="group bg-white rounded-xl border border-charcoal/10 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col">
      {/* Image + Wishlist + Availability */}
      <Link to={`/products/${product.id}`} className="relative block aspect-[3/4] overflow-hidden bg-ivory">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Availability Pill */}
        <span
          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
            product.available
              ? 'bg-white/95 text-forest'
              : 'bg-charcoal/90 text-ivory'
          }`}
        >
          {product.available ? (
            <>
              <CheckCircle2 className="w-3 h-3 text-forest" />
              Available
            </>
          ) : (
            <>
              <Clock className="w-3 h-3 text-gold" />
              Booked
            </>
          )}
        </span>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-charcoal flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              wishlisted ? 'fill-rose-500 text-rose-500' : 'text-charcoal'
            }`}
          />
        </button>
      </Link>

      {/* Details */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-charcoal-light uppercase tracking-wider font-medium">
            <span className="truncate">{product.category}</span>
            <span className="shrink-0 px-1.5 py-0.5 bg-ivory rounded text-charcoal font-semibold">
              Size {product.size}
            </span>
          </div>

          <Link to={`/products/${product.id}`} className="block mt-1.5">
            <h3 className="font-sans text-sm sm:text-base font-semibold text-charcoal group-hover:text-forest transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-charcoal-muted mt-0.5">
            Condition: <span className="font-medium text-charcoal">{product.condition}</span>
          </p>
        </div>

        <div className="pt-2 border-t border-charcoal/10 flex items-center justify-between gap-2">
          <div>
            <span className="text-base sm:text-lg font-bold text-forest">
              ₹{product.pricePerDay.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-charcoal-light"> / day</span>
          </div>

          <Link
            to={`/products/${product.id}`}
            className="text-xs font-semibold text-forest hover:text-gold-dark underline underline-offset-4 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
