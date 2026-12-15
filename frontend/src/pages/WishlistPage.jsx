import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import WishlistSection from '../components/dashboard/WishlistSection';
import { useShop } from '../context/ShopContext';

export default function WishlistPage() {
  const { wishlistCount } = useShop();

  return (
    <MainLayout>
      <div className="container-marketplace py-6 sm:py-10 space-y-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-charcoal-light">
          <Link to="/" className="hover:text-forest transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/dashboard?tab=rent&section=wishlist" className="hover:text-forest transition-colors">
            Dashboard
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-charcoal font-medium">Wishlist</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
              Your Saved Wishlist
            </h1>
            <p className="text-sm text-charcoal-muted mt-1">
              {wishlistCount} {wishlistCount === 1 ? 'outfit' : 'outfits'} saved for future rentals.
            </p>
          </div>
          <Link to="/dashboard?tab=rent&section=wishlist" className="btn-secondary text-xs sm:text-sm">
            Open in Dashboard
          </Link>
        </div>

        <WishlistSection />
      </div>
    </MainLayout>
  );
}
