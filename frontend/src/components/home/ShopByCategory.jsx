import { Link } from 'react-router-dom';
import SectionHeader from '../common/SectionHeader';
import { SHOP_BY_CATEGORY } from '../../data/mockHomepageData';

export default function ShopByCategory() {
  return (
    <section className="py-10 sm:py-14">
      <div className="container-marketplace">
        <SectionHeader
          eyebrow="Curated Wardrobes"
          title="Shop by Category"
          subtitle="Explore peer-listed styles across ethnic, western, and statement accessories."
          actionText="View All Categories"
          actionLink="/products"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-5">
          {SHOP_BY_CATEGORY.map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="group relative rounded-xl overflow-hidden bg-white border border-charcoal/10 shadow-card hover:shadow-card-hover transition-all duration-300"
            >
              <div className="aspect-[3/4] overflow-hidden bg-ivory">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/15 to-transparent" />
              </div>
              <div className="absolute bottom-0 inset-x-0 p-3 text-white">
                <h3 className="font-serif text-base sm:text-lg font-semibold leading-tight">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-gold-light font-medium mt-0.5">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
