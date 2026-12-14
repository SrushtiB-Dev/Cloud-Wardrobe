import SectionHeader from '../common/SectionHeader';
import ProductGrid from '../product/ProductGrid';
import { TRENDING_PRODUCTS } from '../../data/mockHomepageData';

export default function TrendingNow() {
  return (
    <section id="trending-now" className="py-10 sm:py-14 bg-white border-y border-charcoal/10">
      <div className="container-marketplace">
        <SectionHeader
          eyebrow="Most Rented This Week"
          title="Trending Now"
          subtitle="High-demand outfits verified by our team and loved by renters."
          actionText="Browse All"
          actionLink="/products?sort=recommended"
        />
        <ProductGrid products={TRENDING_PRODUCTS} />
      </div>
    </section>
  );
}
