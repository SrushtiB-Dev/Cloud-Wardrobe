import ProductCard from './ProductCard';

export default function ProductGrid({ products = [], emptyMessage = 'No outfits found.' }) {
  if (!products.length) {
    return (
      <div className="bg-white rounded-xl border border-charcoal/10 p-10 text-center">
        <p className="font-serif text-lg text-charcoal">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
