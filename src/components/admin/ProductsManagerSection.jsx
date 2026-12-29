import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiPlus, FiSearch, FiX } from 'react-icons/fi';
import ProductFormCard from './ProductFormCard.jsx';
import ProductDetailModal from './ProductDetailModal.jsx';
import { buildCloudinaryUrl } from '../../utils/cloudinaryUrl.js';

export default function ProductsManagerSection({
  apiUrl,
  token,
  products = [],
  categories = [],
  loading = false,
  onChanged,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [openInEditMode, setOpenInEditMode] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'all' ||
        p.categoryId === selectedCategory ||
        String(p.category || '').toLowerCase() === selectedCategory.toLowerCase();

      if (!matchesCat) return false;
      if (!q) return true;

      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedCategory]);

  const hasActiveFilter = search.trim() !== '' || selectedCategory !== 'all';

  async function handleDeleteProduct(product) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete product');

      toast.success(
        data.archived
          ? `${product.name} marked inactive (order history kept)`
          : `Deleted ${product.name}`
      );
      await onChanged?.();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, category, or notes..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <FiX />
              </button>
            )}
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white sm:w-48"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="lg:hidden inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-sm font-medium"
        >
          <FiPlus />
          {showCreateForm ? 'Hide Add Form' : 'Add Product'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`lg:col-span-4 ${showCreateForm ? 'block' : 'hidden lg:block'}`}>
          <ProductFormCard
            apiUrl={apiUrl}
            token={token}
            categories={categories}
            editingProduct={null}
            onCategoryCreated={() => onChanged?.()}
            onSaved={() => {
              onChanged?.();
              setShowCreateForm(false);
            }}
          />
        </div>

        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Showing <strong className="text-slate-800">{filteredProducts.length}</strong> of{' '}
              {products.length} products
            </span>
            <span>Tap any product to view details &amp; edit</span>
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              Loading products...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-500">
                No products match your search or category filter.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('all');
                  }}
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 min-[316px]:grid-cols-2 min-[475px]:grid-cols-3 sm:gap-4 min-[800px]:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product) => {
                const imgUrl = product.imageUrl ?? product.image_url ?? '';
                const thumbUrl = imgUrl
                  ? buildCloudinaryUrl(imgUrl, { width: 360, height: 270, crop: 'fill' })
                  : '';
                const priceKes = Number(product.priceKes ?? product.price_kes ?? 0);
                const stockQty = Number(product.stockQty ?? product.stock_qty ?? 0);
                const isActive =
                  product.isActive !== undefined
                    ? Boolean(product.isActive)
                    : product.is_active !== false;

                return (
                  <div
                    key={product.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedProductId(product.id);
                      setOpenInEditMode(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProductId(product.id);
                        setOpenInEditMode(false);
                      }
                    }}
                    className="group text-left bg-white border border-slate-200 hover:border-slate-400 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition"
                  >
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between gap-2 min-w-0">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-medium text-slate-500 truncate">
                            {product.category || 'Uncategorized'}
                          </span>
                          <span
                            className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>

                        <h4 className="font-semibold text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug group-hover:underline">
                          {product.name}
                        </h4>
                      </div>

                      <div className="flex items-baseline justify-between gap-1.5 pt-1 border-t border-slate-100">
                        <span className="text-xs font-bold text-slate-900 tabular-nums truncate">
                          KES {priceKes.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
                          {stockQty} left
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ProductDetailModal
        apiUrl={apiUrl}
        token={token}
        categories={categories}
        product={selectedProduct}
        initialEditMode={openInEditMode}
        onClose={() => {
          setSelectedProductId(null);
          setOpenInEditMode(false);
        }}
        onCategoryCreated={() => onChanged?.()}
        onSaved={() => onChanged?.()}
        onDelete={handleDeleteProduct}
      />
    </div>
  );
}