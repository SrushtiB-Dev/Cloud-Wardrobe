import { FILTER_OPTIONS } from '../../data/mockProducts';

function FilterGroup({ title, children }) {
  return (
    <div className="py-4 border-b border-charcoal/10 last:border-b-0">
      <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal mb-3">{title}</h3>
      {children}
    </div>
  );
}

export default function FilterSidebar({
  filters,
  onToggleArrayFilter,
  onPriceRangeChange,
  onDateChange,
  onClearAll,
  activeFilterCount = 0,
}) {
  const isPriceRangeSelected = (range) =>
    filters.minPrice === range.min && filters.maxPrice === range.max;

  return (
    <div className="bg-white rounded-xl border border-charcoal/10 p-5 shadow-card">
      <div className="flex items-center justify-between pb-3 border-b border-charcoal/10">
        <h2 className="font-serif text-lg font-bold text-charcoal">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-forest hover:text-gold-dark underline underline-offset-4"
          >
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Category */}
      <FilterGroup title="Category">
        <div className="space-y-2">
          {FILTER_OPTIONS.categories.map((cat) => (
            <label
              key={cat.slug}
              className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer hover:text-forest"
            >
              <input
                type="checkbox"
                checked={filters.categories.includes(cat.slug)}
                onChange={() => onToggleArrayFilter('categories', cat.slug)}
                className="w-4 h-4 rounded border-charcoal/30 text-forest focus:ring-forest accent-forest"
              />
              <span>{cat.label}</span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Gender */}
      <FilterGroup title="Gender">
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.genders.map((gender) => {
            const active = filters.genders.includes(gender);
            return (
              <button
                key={gender}
                type="button"
                onClick={() => onToggleArrayFilter('genders', gender)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-forest text-white border-forest'
                    : 'bg-ivory text-charcoal border-charcoal/15 hover:border-forest'
                }`}
              >
                {gender}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Size */}
      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.sizes.map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => onToggleArrayFilter('sizes', size)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-forest text-white border-forest'
                    : 'bg-ivory text-charcoal border-charcoal/15 hover:border-forest'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      {/* Rental Price Range */}
      <FilterGroup title="Rental Price / Day">
        <div className="space-y-2">
          {FILTER_OPTIONS.priceRanges.map((range) => {
            const active = isPriceRangeSelected(range);
            return (
              <label
                key={range.label}
                className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer hover:text-forest"
              >
                <input
                  type="radio"
                  name="priceRange"
                  checked={active}
                  onChange={() =>
                    onPriceRangeChange(active ? 0 : range.min, active ? Infinity : range.max)
                  }
                  onClick={() => {
                    if (active) onPriceRangeChange(0, Infinity);
                  }}
                  className="w-4 h-4 text-forest focus:ring-forest accent-forest"
                />
                <span>{range.label}</span>
              </label>
            );
          })}
        </div>
      </FilterGroup>

      {/* Condition */}
      <FilterGroup title="Condition">
        <div className="space-y-2">
          {FILTER_OPTIONS.conditions.map((cond) => (
            <label
              key={cond}
              className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer hover:text-forest"
            >
              <input
                type="checkbox"
                checked={filters.conditions.includes(cond)}
                onChange={() => onToggleArrayFilter('conditions', cond)}
                className="w-4 h-4 rounded border-charcoal/30 text-forest focus:ring-forest accent-forest"
              />
              <span>{cond}</span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Occasion */}
      <FilterGroup title="Occasion">
        <div className="space-y-2">
          {FILTER_OPTIONS.occasions.map((occ) => (
            <label
              key={occ.slug}
              className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer hover:text-forest"
            >
              <input
                type="checkbox"
                checked={filters.occasions.includes(occ.slug)}
                onChange={() => onToggleArrayFilter('occasions', occ.slug)}
                className="w-4 h-4 rounded border-charcoal/30 text-forest focus:ring-forest accent-forest"
              />
              <span>{occ.label}</span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Availability Dates */}
      <FilterGroup title="Availability Dates">
        <div className="space-y-2.5">
          <div>
            <label className="block text-xs text-charcoal-muted mb-1" htmlFor="filter-start-date">
              From
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => onDateChange('startDate', e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory border border-charcoal/15 rounded-lg focus:outline-none focus:border-forest"
            />
          </div>
          <div>
            <label className="block text-xs text-charcoal-muted mb-1" htmlFor="filter-end-date">
              To
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              min={filters.startDate || new Date().toISOString().split('T')[0]}
              onChange={(e) => onDateChange('endDate', e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory border border-charcoal/15 rounded-lg focus:outline-none focus:border-forest"
            />
          </div>
        </div>
      </FilterGroup>
    </div>
  );
}
