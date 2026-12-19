import { useEffect, useState } from 'react';
import { FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import ProductFormCard from './ProductFormCard.jsx';
import { buildCloudinaryUrl } from '../../utils/cloudinaryUrl.js';

export default function ProductDetailModal({
  apiUrl,
  token,
  categories,
  product,
  initialEditMode = false,
  onClose,
  onCategoryCreated,
  onSaved,
  onDelete,
}) {
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setIsEditing(initialEditMode);
  }, [product, initialEditMode]);

  useEffect(() => {
    if (!product) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose?.();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const imageUrl = product.imageUrl ?? product.image_url ?? '';
  const previewUrl = imageUrl
    ? buildCloudinaryUrl(imageUrl, { width: 800, height: 600, crop: 'fill' })
    : '';
  const priceKes = Number(product.priceKes ?? product.price_kes ?? 0);
  const stockQty = Number(product.stockQty ?? product.stock_qty ?? 0);
  const isActive =
    product.isActive !== undefined ? Boolean(product.isActive) : product.is_active !== false;

  async function handleDeleteClick() {
    if (!onDelete) return;
    setDeleting(true);
    try {
      await onDelete(product);
      onClose?.();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[1px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? `Edit ${product.name}` : product.name}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-white border-b border-slate-100">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {isEditing ? 'Edit Product' : 'Product Details'}
            </p>
            <h3 className="font-semibold text-slate-900 truncate">{product.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        <div className="p-5">
          {isEditing ? (
            <ProductFormCard
              apiUrl={apiUrl}
              token={token}
              categories={categories}
              editingProduct={product}
              onCancelEdit={() => setIsEditing(false)}
              onCategoryCreated={onCategoryCreated}
              onSaved={(updated) => {
                onSaved?.(updated, true);
                setIsEditing(false);
              }}
            />
          ) : (
            <div className="space-y-5">
              <div className="aspect-[16/10] w-full rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                    No image uploaded
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500">Category</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                    {product.category || 'Uncategorized'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500">Price</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5 tabular-nums">
                    KES {priceKes.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500">Stock</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5 tabular-nums">
                    {stockQty} units
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500">Status</p>
                  <p
                    className={`text-sm font-semibold mt-0.5 ${
                      isActive ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>

              {product.description && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                    Description
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteClick}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 text-rose-700 px-4 py-2.5 text-sm font-medium hover:bg-rose-50 disabled:opacity-50"
                >
                  <FiTrash2 />
                  {deleting ? 'Deleting...' : 'Delete Product'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800"
                >
                  <FiEdit2 />
                  Edit Product
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}