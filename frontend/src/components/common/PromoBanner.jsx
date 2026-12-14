import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function PromoBanner({
  eyebrow,
  title,
  description,
  ctaText,
  ctaLink,
  image,
  highlights = [],
}) {
  return (
    <div className="rounded-2xl overflow-hidden bg-forest text-ivory border border-gold/25 shadow-card grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
        {eyebrow && (
          <span className="text-gold text-xs font-bold uppercase tracking-[0.2em] mb-2">
            {eyebrow}
          </span>
        )}
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-snug">
          {title}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-ivory/85 leading-relaxed max-w-xl">
          {description}
        </p>

        {highlights.length > 0 && (
          <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-ivory/90">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7">
          <Link to={ctaLink} className="btn-gold">
            <span>{ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-forest/60 via-transparent to-transparent" />
      </div>
    </div>
  );
}
