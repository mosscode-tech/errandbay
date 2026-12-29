import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiArrowUp, FiSearch, FiShoppingBag, FiX } from 'react-icons/fi';
import { apiRequest } from '../api/client.js';
import SEO from '../components/SEO.jsx';
import ProductCard from '../components/ProductCard.jsx';

const GRID_CLASS =
  'grid grid-cols-1 gap-2.5 min-[316px]:grid-cols-2 min-[475px]:grid-cols-3 sm:gap-4 min-[800px]:grid-cols-4 xl:grid-cols-5';

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showBackToTop, setShowBackToTop] = useState(false);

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

  useEffect(() => {
    function handleScroll() {
      setShowBackToTop(window.scrollY > 300);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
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

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-5 overflow-x-clip">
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
        className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 space-y-3"
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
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
        <div className={GRID_CLASS}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-3.5 space-y-2">
                <div className="h-3 w-16 bg-slate-200 rounded" />
                <div className="h-4 w-4/5 bg-slate-200 rounded" />
                <div className="h-8 w-full bg-slate-100 rounded mt-3" />
              </div>
            </div>
          ))}
        </div>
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
        <div className={GRID_CLASS}>
          {filteredProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className={`fixed bottom-5 right-5 z-30 inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/40 transition-all duration-200 ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <FiArrowUp className="text-lg" />
      </button>
    </main>
  );
}