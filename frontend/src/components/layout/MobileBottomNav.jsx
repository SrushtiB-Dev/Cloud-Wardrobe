import { NavLink } from 'react-router-dom';
import { Home, Grid, Heart, ShoppingBag, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';

export default function MobileBottomNav() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { wishlistCount, cartCount } = useShop();
  const accountTarget = isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login';

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/products', label: 'Categories', icon: Grid },
    { to: '/wishlist', label: 'Wishlist', icon: Heart, badge: wishlistCount },
    { to: '/cart', label: 'Cart', icon: ShoppingBag, badge: cartCount },
    { to: accountTarget, label: 'Account', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-charcoal/15 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="grid grid-cols-5 h-16">
        {navItems.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive ? 'text-forest font-semibold' : 'text-charcoal-light hover:text-forest'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.75]'}`} />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-gold text-charcoal text-[9px] font-bold min-w-[15px] h-[15px] px-1 rounded-full inline-flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </div>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
