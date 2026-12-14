import { Star, Quote } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { TESTIMONIALS } from '../../data/mockHomepageData';

export default function TestimonialsSection() {
  return (
    <section className="py-12 sm:py-16 bg-white border-y border-charcoal/10">
      <div className="container-marketplace">
        <SectionHeader
          eyebrow="Community Voices"
          title="Loved by Renters & Lenders"
          subtitle="Real stories from customers sharing wardrobes across India."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.id}
              className="bg-ivory rounded-xl p-6 border border-charcoal/10 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 text-gold">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-forest/25" />
                </div>
                <p className="text-sm text-charcoal leading-relaxed">“{t.quote}”</p>
              </div>

              <footer className="pt-3 border-t border-charcoal/10 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-charcoal">{t.name}</p>
                  <p className="text-xs text-charcoal-light">
                    {t.role} • {t.city}
                  </p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
