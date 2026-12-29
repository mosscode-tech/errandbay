import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiUploadCloud } from 'react-icons/fi';
import {
  ALLOWED_IMAGE_ACCEPT,
  uploadAdminImage,
} from '../../utils/imageUpload.js';

const EMPTY_PRODUCT = {
  name: '',
  categoryId: '',
  priceKes: '',
  stockQty: '10',
  imageUrl: '',
  imagePublicId: '',
  description: '',
  isActive: true,
};

function resolveCategoryId(product, categories) {
  if (!product) return categories[0]?.id || '';
  if (product.categoryId && categories.some((c) => c.id === product.categoryId)) {
    return product.categoryId;
  }
  if (product.category_id && categories.some((c) => c.id === product.category_id)) {
    return product.category_id;
  }
  const byName = categories.find(
    (c) => c.name?.toLowerCase() === String(product.category || '').toLowerCase()
  );
  return byName?.id || categories[0]?.id || '';
}

export default function ProductFormCard({
  apiUrl,
  token,
  categories = [],
  editingProduct,
  onCancelEdit,
  onCategoryCreated,
  onSaved,
}) {
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  // Only reset the form when the selected product changes (not on every
  // categories identity change, which used to wipe unsaved edits).
  const editingProductId = editingProduct?.id ?? null;
  useEffect(() => {
    if (editingProduct) {
      const resolvedCatId = resolveCategoryId(editingProduct, categories);
      const existingImg = editingProduct.imageUrl ?? editingProduct.image_url ?? '';
      const existingStock = editingProduct.stockQty ?? editingProduct.stock_qty ?? 0;
      const existingPrice = editingProduct.priceKes ?? editingProduct.price_kes ?? '';
      const activeFlag =
        editingProduct.isActive !== undefined
          ? Boolean(editingProduct.isActive)
          : editingProduct.is_active !== false;

      setForm({
        name: editingProduct.name || '',
        categoryId: resolvedCatId,
        priceKes: String(existingPrice),
        stockQty: String(existingStock),
        imageUrl: existingImg,
        imagePublicId: '',
        description: editingProduct.description || '',
        isActive: activeFlag,
      });
    } else {
      setForm({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingProductId]);

  // Fill in a valid category once categories finish loading without touching
  // the rest of the form.
  useEffect(() => {
    if (categories.length === 0) return;
    setForm((prev) => {
      const hasCurrent = prev.categoryId && categories.some((c) => c.id === prev.categoryId);
      if (hasCurrent) return prev;
      const nextCategoryId = editingProduct
        ? resolveCategoryId(editingProduct, categories)
        : categories[0]?.id || '';
      return nextCategoryId ? { ...prev, categoryId: nextCategoryId } : prev;
    });
  }, [categories, editingProduct]);

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file || uploadingImage) {
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    try {
      const data = await uploadAdminImage({ apiUrl, token, file });

      setForm((p) => ({
        ...p,
        imageUrl: data.url,
        imagePublicId: data.publicId || '',
      }));
      toast.success('Uploaded to Cloudinary');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  }

  async function handleAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;

    setAddingCategory(true);
    try {
      const res = await fetch(`${apiUrl}/api/admin/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to add category');

      setNewCategoryName('');
      setForm((p) => ({ ...p, categoryId: data.category.id }));
      toast.success(`Added category: ${data.category.name}`);
      onCategoryCreated?.(data.category);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAddingCategory(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const isEditing = Boolean(editingProduct?.id);

    if (!form.imageUrl && !isEditing) {
      toast.error('Please upload an image from your device first.');
      return;
    }

    setSaving(true);
    try {
      const url = isEditing
        ? `${apiUrl}/api/admin/products/${editingProduct.id}`
        : `${apiUrl}/api/admin/products`;
      const method = isEditing ? 'PATCH' : 'POST';

      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId,
        priceKes: Number(form.priceKes),
        stockQty: Number(form.stockQty),
        imageUrl: form.imageUrl || null,
        description: form.description.trim() || '',
        isActive: form.isActive,
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      toast.success(isEditing ? `Updated ${data.product.name}` : `Added ${data.product.name}`);
      if (!isEditing) {
        setForm({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || '' });
      }
      onSaved?.(data.product, isEditing);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      id="product-form-card"
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-lg text-slate-900">
          {editingProduct ? 'Edit Product' : 'Add Product'}
        </h2>
        {editingProduct && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            Cancel
          </button>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
        <select
          required
          value={form.categoryId}
          onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <div className="flex gap-2 mt-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            disabled={addingCategory || !newCategoryName.trim()}
            onClick={handleAddCategory}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            {addingCategory ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Price (KES) *</label>
          <input
            type="number"
            required
            min="0"
            value={form.priceKes}
            onChange={(e) => setForm((p) => ({ ...p, priceKes: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Stock Qty *</label>
          <input
            type="number"
            required
            min="0"
            step="1"
            value={form.stockQty}
            onChange={(e) => setForm((p) => ({ ...p, stockQty: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium text-slate-700 mb-1">
          Product Image (Device Upload) {editingProduct ? '' : '*'}
        </span>
        <label className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center cursor-pointer hover:border-slate-500">
          <FiUploadCloud className="text-xl text-slate-600" />
          <span className="text-xs font-medium text-slate-700">
            {uploadingImage ? 'Uploading to Cloudinary...' : 'Choose image from device'}
          </span>
          <input
            type="file"
            accept={ALLOWED_IMAGE_ACCEPT}
            disabled={uploadingImage}
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
        {form.imageUrl && (
          <img
            src={form.imageUrl}
            alt="Preview"
            className="mt-2.5 w-full h-36 object-cover rounded-xl border border-slate-200"
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
          className="rounded border-slate-300"
        />
        Active in storefront
      </label>

      <button
        type="submit"
        disabled={saving || uploadingImage}
        className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
      </button>
    </form>
  );
}