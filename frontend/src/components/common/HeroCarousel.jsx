import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

export default function HeroCarousel({ slides = [] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;

  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const next = () => setCurrent((c) => (c + 1) % slides.length);

  return (
    <section aria-label="Featured promotions" className="relative bg-forest overflow-hidden">
      <div className="relative h-[400px] sm:h-[470px] lg:h-[520px] w-full">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/90 via-forest-dark/65 to-transparent" />

            <div className="absolute inset-0 flex items-center">
              <div className="container-marketplace w-full">
                <div className="max-w-xl text-white">
                  {slide.badge && (
                    <span className="inline-block bg-gold/95 text-charcoal text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full mb-4">
                      {slide.badge}
                    </span>
                  )}
                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white">
                    {slide.title}
                  </h1>
                  <p className="mt-3 sm:mt-4 text-sm sm:text-base text-ivory/90 leading-relaxed">
                    {slide.subtitle}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link to={slide.ctaLink} className="btn-gold">
                      <span>{slide.ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {slide.secondaryCtaText && (
                      <Link
                        to={slide.secondaryCtaLink}
                        className="inline-flex items-center justify-center gap-2 border border-ivory/40 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        {slide.secondaryCtaText}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous banner"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 text-charcoal items-center justify-center shadow hover:bg-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next banner"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 text-charcoal items-center justify-center shadow hover:bg-white transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrent(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === current ? 'w-7 bg-gold' : 'w-2 bg-white/60 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
