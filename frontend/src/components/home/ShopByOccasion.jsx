import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { OCCASIONS } from '../../data/mockHomepageData';

export default function ShopByOccasion() {
  return (
    <section className="py-10 sm:py-14">
      <div className="container-marketplace">
        <SectionHeader
          eyebrow="Dressed For Every Moment"
          title="Shop by Occasion"
          subtitle="Find the right silhouette for weddings, cocktail nights, festivals, and formal events."
          actionText="Explore Occasions"
          actionLink="/products"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {OCCASIONS.map((item) => (
            <Link
              key={item.slug}
              to={`/products?occasion=${item.slug}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-forest shadow-card hover:shadow-card-hover transition-all duration-300"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/90 via-forest-dark/30 to-transparent" />

              <span className="absolute top-3 left-3 bg-gold text-charcoal text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                {item.tag}
              </span>

              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white flex items-end justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl font-bold leading-snug">{item.title}</h3>
                  <p className="text-xs text-ivory/80 mt-0.5">{item.subtitle}</p>
                </div>
                <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0 group-hover:bg-gold group-hover:text-charcoal transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
