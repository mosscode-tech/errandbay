import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiSearch, FiShoppingBag, FiX } from 'react-icons/fi';
import { apiRequest } from '../api/client.js';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    let active = true;
    apiRequest('/api/products')
      .then((data) => {
        if (!active) return;
        const list = (data.products || []).filter(
          (item) => item && (item.isActive !== undefined ? item.isActive : item.is_active !== false)
        );
        setProducts(list);
      })
      .catch((err) => {
        if (active) toast.error(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const item of products) {
      const label = String(item.category || '').trim();
      if (!label) continue;
      const key = item.categoryId || item.category_id || label.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { id: key, name: label });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const activeCat = categories.find((c) => c.id === selectedCategory);

    return products.filter((item) => {
      if (selectedCategory !== 'all') {
        const itemCatId = item.categoryId || item.category_id;
        const matchesId = itemCatId === selectedCategory;
        const matchesName =
          activeCat &&
          String(item.category || '').trim().toLowerCase() === activeCat.name.toLowerCase();
        if (!matchesId && !matchesName) return false;
      }

      if (!needle) return true;
      const haystack = [item.name, item.category, item.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [products, categories, search, selectedCategory]);

  const hasFilters = Boolean(search.trim()) || selectedCategory !== 'all';

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <SEO
        title="Shop | ErrandBay"
        description="Browse ErrandBay essentials and gear with fast local delivery."
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">ErrandBay Store</h1>
          <p className="text-slate-600 mt-1 text-sm sm:text-base">
            Products ready for dispatch and local delivery.
          </p>
        </div>
        <FiShoppingBag className="text-2xl text-slate-500 shrink-0" />
      </div>

      <section
        aria-label="Search and filter products"
        className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <FiSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, categories, or descriptions..."
              aria-label="Search products"
              className="w-full rounded-xl border border-slate-300 bg-slate-50/60 focus:bg-white pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <FiX className="text-sm" />
              </button>
            )}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
              }}
              className="shrink-0 rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All ({products.length})
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                aria-pressed={active}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </section>

      {loading ? (
        <p className="text-slate-500">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-600">
          No active products found yet.
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3">
          <p className="text-slate-600 text-sm">No products match your search or category.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
            }}
            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-xs font-medium hover:bg-slate-800"
          >
            Show all products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}
    </main>
  );
}