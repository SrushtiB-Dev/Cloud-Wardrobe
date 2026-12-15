import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, PlusCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { wishlistCount, cartCount } = useShop();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-charcoal/10 shadow-nav">
      <div className="container-marketplace py-3">
        <div className="flex items-center justify-between gap-4 lg:gap-8">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex flex-col shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
          >
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-forest group-hover:text-forest-light transition-colors">
              Cloud-Wardrobe
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-gold-dark font-medium -mt-0.5 hidden sm:block">
              Your Style • Your Cloud
            </span>
          </Link>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl relative"
            role="search"
          >
            <Search className="w-4 h-4 text-charcoal-light absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lehengas, tuxedos, ethnic wear, sizes, or occasions..."
              aria-label="Search clothing for rent"
              className="w-full pl-11 pr-24 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal placeholder:text-charcoal-light focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-forest text-white text-xs font-medium px-4 py-1.5 rounded-md hover:bg-forest-dark transition-colors"
            >
              Search
            </button>
          </form>

          {/* Right Action Links */}
          <nav className="flex items-center gap-2 sm:gap-5 shrink-0" aria-label="User actions">
            <Link
              to="/dashboard?tab=lend&section=add-listing"
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest border border-forest/25 px-3.5 py-2 rounded-lg hover:bg-forest hover:text-white transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Lend Clothes
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="flex items-center gap-1.5 text-forest hover:text-forest-dark transition-colors p-1.5 sm:px-2 sm:py-1.5 rounded-lg"
                  aria-label="Account dashboard"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden sm:inline text-sm font-semibold">
                    {user?.name?.split(' ')[0] || 'Account'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-1.5 rounded-lg text-charcoal-light hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-charcoal hover:text-forest transition-colors p-1.5 sm:px-2 sm:py-1.5 rounded-lg"
                aria-label="Account and Login"
              >
                <User className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-medium">Account</span>
              </Link>
            )}

            <Link
              to="/wishlist"
              className="relative flex items-center gap-1.5 text-charcoal hover:text-forest transition-colors p-1.5 sm:px-2 sm:py-1.5 rounded-lg"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              <span className="hidden sm:inline text-sm font-medium">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 sm:static sm:ml-0.5 bg-forest text-white text-[10px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full inline-flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 text-charcoal hover:text-forest transition-colors p-1.5 sm:px-2 sm:py-1.5 rounded-lg"
              aria-label="Rental Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden sm:inline text-sm font-medium">Cart</span>
              <span className="absolute -top-0.5 -right-0.5 sm:static sm:ml-0.5 bg-gold text-charcoal text-[10px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full inline-flex items-center justify-center">
                {cartCount}
              </span>
            </Link>
          </nav>
        </div>

        {/* Mobile Sticky Search Bar */}
        <form onSubmit={handleSearch} className="mt-2.5 md:hidden relative" role="search">
          <Search className="w-4 h-4 text-charcoal-light absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search outfits, occasions, sizes..."
            aria-label="Search clothing for rent"
            className="w-full pl-10 pr-4 py-2 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal placeholder:text-charcoal-light focus:outline-none focus:border-forest"
          />
        </form>
      </div>
    </header>
  );
}
