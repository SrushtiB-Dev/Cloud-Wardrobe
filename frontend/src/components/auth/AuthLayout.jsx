import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import MainLayout from '../layout/MainLayout';

export default function AuthLayout({ title, subtitle, badge, children, footer }) {
  return (
    <MainLayout>
      <section className="py-10 sm:py-16">
        <div className="container-marketplace max-w-md">
          <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-6 sm:p-8">
            <div className="text-center mb-6">
              {badge && (
                <span className="inline-flex items-center gap-1.5 bg-forest/10 text-forest text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {badge}
                </span>
              )}
              <Link to="/" className="block font-serif text-xl font-bold text-forest">
                Cloud-Wardrobe
              </Link>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-2">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-charcoal-muted mt-1.5 leading-relaxed">{subtitle}</p>
              )}
            </div>

            {children}

            {footer && (
              <div className="mt-6 pt-5 border-t border-charcoal/10 text-center text-sm text-charcoal-muted">
                {footer}
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
