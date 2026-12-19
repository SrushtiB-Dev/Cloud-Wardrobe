import { useState, useEffect } from 'react';
import SectionHeader from '../common/SectionHeader';
import ProductGrid from '../product/ProductGrid';
import { fetchProducts } from '../../services/productService';

export default function TrendingNow() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    fetchProducts({ sort: 'recommended', limit: 4 }).then((items) => {
      if (active) setProducts((items || []).slice(0, 4));
    });
    return () => {
      active = false;
    };
  }, []);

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
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
