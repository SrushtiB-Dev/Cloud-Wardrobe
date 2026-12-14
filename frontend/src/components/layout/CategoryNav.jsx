import { Link } from 'react-router-dom';
import { NAV_CATEGORIES } from '../../data/mockHomepageData';

export default function CategoryNav() {
  return (
    <nav
      aria-label="Product categories"
      className="bg-ivory border-b border-charcoal/10"
    >
      <div className="container-marketplace">
        <ul className="flex items-center md:justify-center gap-2 sm:gap-6 lg:gap-10 overflow-x-auto no-scrollbar py-2.5">
          {NAV_CATEGORIES.map((category) => (
            <li key={category.slug} className="shrink-0">
              <Link
                to={`/products?category=${category.slug}`}
                className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-medium text-charcoal hover:text-forest hover:bg-forest/5 transition-colors whitespace-nowrap"
              >
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
