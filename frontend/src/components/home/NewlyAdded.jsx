import { useState, useEffect } from 'react';
import SectionHeader from '../common/SectionHeader';
import ProductGrid from '../product/ProductGrid';
import { fetchProducts } from '../../services/productService';

export default function NewlyAdded() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    fetchProducts({ sort: 'newest', limit: 4 }).then((items) => {
      if (active) setProducts((items || []).slice(0, 4));
    });
    return () => {
      active = false;
    };
  }, []);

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
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
