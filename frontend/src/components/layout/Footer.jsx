import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';
import { NAV_CATEGORIES } from '../../data/mockHomepageData';

export default function Footer() {
  return (
    <footer className="bg-forest text-ivory pt-14 pb-24 md:pb-10 border-t border-gold/20">
      <div className="container-marketplace">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-ivory/15">
          {/* Brand */}
          <div>
            <Link to="/" className="font-serif text-2xl font-bold text-white tracking-tight">
              Cloud-Wardrobe
            </Link>
            <p className="text-gold text-xs uppercase tracking-widest mt-1">
              Your Style. Your Wardrobe. Your Cloud.
            </p>
            <p className="text-ivory/75 text-sm leading-relaxed mt-4">
              India’s peer-to-peer luxury clothing rental marketplace. Rent designer &amp; occasion
              wear from verified wardrobes or monetize your own closet.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a
                href="#instagram"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#twitter"
                aria-label="Twitter"
                className="w-9 h-9 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-gold hover:text-charcoal transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Browse Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              {NAV_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="hover:text-gold transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Marketplace & Account */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/products" className="hover:text-gold transition-colors">
                  All Rental Outfits
                </Link>
              </li>
              <li>
                <Link to="/dashboard?tab=add-clothing" className="hover:text-gold transition-colors">
                  Lend Your Clothes (Earn 90%)
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-gold transition-colors">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-gold transition-colors">
                  Customer Login / Register
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-gold transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Support */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Trust &amp; Support
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>Every listing is admin-verified before going live.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>support@cloudwardrobe.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>Pan-India Peer-to-Peer Delivery</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/65">
          <p>© {new Date().getFullYear()} Cloud-Wardrobe. All rights reserved.</p>
          <p>10% Transparent Platform Commission • Secure Razorpay Payments</p>
        </div>
      </div>
    </footer>
  );
}
