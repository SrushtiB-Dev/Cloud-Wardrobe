import SectionHeader from '../common/SectionHeader';
import ProductGrid from '../product/ProductGrid';
import { NEWLY_ADDED_PRODUCTS } from '../../data/mockHomepageData';

export default function NewlyAdded() {
  return (
    <section className="py-10 sm:py-14 bg-white border-y border-charcoal/10">
      <div className="container-marketplace">
        <SectionHeader
          eyebrow="Fresh From Member Closets"
          title="Newly Added Clothes"
          subtitle="Recently approved listings ready for your next celebration."
          actionText="See New Arrivals"
          actionLink="/products?sort=newest"
        />
        <ProductGrid products={NEWLY_ADDED_PRODUCTS} />
      </div>
    </section>
  );
}
