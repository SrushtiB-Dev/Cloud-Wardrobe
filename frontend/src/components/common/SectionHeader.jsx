import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({ eyebrow, title, subtitle, actionText, actionLink }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
      <div>
        {eyebrow && (
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark block mb-1">
            {eyebrow}
          </span>
        )}
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">{title}</h2>
        {subtitle && <p className="text-sm text-charcoal-muted mt-1">{subtitle}</p>}
      </div>

      {actionText && actionLink && (
        <Link
          to={actionLink}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold-dark transition-colors shrink-0"
        >
          <span>{actionText}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
