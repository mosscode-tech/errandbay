import { FiSearch, FiX } from 'react-icons/fi';

export default function StorefrontFilterBar({
  search = '',
  onSearchChange,
  categories = [],
  selectedCategory = 'all',
  onSelectCategory,
  totalCount = 0,
  filteredCount = 0,
}) {
  const hasActiveFilters = Boolean(search.trim()) || selectedCategory !== 'all';

  return (
    <section
      aria-label="Search and filter products"
      className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-3"
    >
      {/* Search Row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <FiSearch
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search groceries, tech, essentials..."
            aria-label="Search products"
            className="w-full rounded-xl border border-slate-300 bg-slate-50/60 focus:bg-white pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <FiX className="text-sm" />
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              onSearchChange?.('');
              onSelectCategory?.('all');
            }}
            className="shrink-0 rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset
          </button>
        )}
      </div>

      {/* Category Chips: horizontally scrollable on mobile, wraps on desktop */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectCategory?.('all')}
          aria-pressed={selectedCategory === 'all'}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          All
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory?.(cat.id)}
              aria-pressed={isSelected}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                isSelected
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Result Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
        <span>
          Showing <strong className="text-slate-900 tabular-nums">{filteredCount}</strong> of{' '}
          <span className="tabular-nums">{totalCount}</span> items
        </span>
        {selectedCategory !== 'all' && (
          <span className="text-slate-600 font-medium">Filtered by category</span>
        )}
      </div>
    </section>
  );
}