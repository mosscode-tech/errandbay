import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiPackage } from 'react-icons/fi';
import { useCart } from '../context/CartContext.jsx';
import { getProductIdentifier } from '../utils/productUtils.js';
import { buildProductImageProps } from '../utils/cloudinaryUrl.js';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

function resolveImageUrl(rawUrl) {
  if (!rawUrl) return '';
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return rawUrl.startsWith('/') ? rawUrl : `${API_URL}/${rawUrl}`;
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  if (!product) return null;

  const stockQty = Number(product.stockQty ?? product.stock_qty ?? 0);
  const priceKes = Number(product.priceKes ?? product.price_kes ?? 0);
  const inStock = stockQty > 0;
  const rawImageUrl = resolveImageUrl(product.imageUrl || product.image_url);
  const productId = getProductIdentifier(product);
  const detailPath = productId ? `/products/${encodeURIComponent(productId)}` : '';

  const imageProps = buildProductImageProps(rawImageUrl, {
    widths: [320, 480, 640],
    aspectRatio: 4 / 3,
    sizes: '(max-width: 475px) 50vw, (max-width: 800px) 33vw, 20vw',
  });

  const showImage = Boolean(imageProps.src) && failedImageUrl !== rawImageUrl;

  const mediaContent = showImage ? (
    <img
      src={imageProps.src}
      srcSet={imageProps.srcSet}
      sizes={imageProps.sizes}
      alt={product.name || 'Product'}
      loading="lazy"
      decoding="async"
      onError={() => setFailedImageUrl(rawImageUrl)}
      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
    />
  ) : (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1">
      <FiPackage className="text-xl" />
      <span className="text-[11px] font-medium">No image</span>
    </div>
  );

  return (
    <article className="min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
      <div className="min-w-0">
        {detailPath ? (
          <Link
            to={detailPath}
            className="block aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-100"
          >
            {mediaContent}
          </Link>
        ) : (
          <div className="block aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-100">
            {mediaContent}
          </div>
        )}

        <div className="p-3 sm:p-4 min-w-0">
          <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
            {product.category || 'Uncategorized'}
          </span>
          <h2 className="text-sm sm:text-base font-semibold mt-0.5 text-slate-900 line-clamp-2 leading-snug">
            {detailPath ? (
              <Link to={detailPath} className="hover:underline">
                {product.name}
              </Link>
            ) : (
              product.name
            )}
          </h2>
          {product.description && (
            <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>
      </div>

      <div className="px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 border-t border-slate-100 space-y-2 min-w-0">
        <div className="flex items-baseline justify-between gap-1.5 min-w-0">
          <p className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
            KES {priceKes.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {inStock ? `${stockQty} in stock` : 'Out of stock'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addItem(product, 1)}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 text-slate-800 px-2 py-1.5 text-xs font-medium hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            title="Add to cart"
          >
            <FiShoppingCart className="shrink-0 text-[11px]" />
            <span>Add</span>
          </button>

          {detailPath ? (
            <Link
              to={detailPath}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 text-white px-2 py-1.5 text-xs font-medium hover:bg-slate-800 whitespace-nowrap"
            >
              View
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 text-white px-2 py-1.5 text-xs font-medium opacity-40 whitespace-nowrap"
            >
              View
            </button>
          )}
        </div>
      </div>
    </article>
  );
}