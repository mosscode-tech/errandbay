import { useEffect, useState } from 'react';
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
  const [imgFailed, setImgFailed] = useState(false);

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
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  });

  useEffect(() => {
    setImgFailed(false);
  }, [rawImageUrl]);

  const showImage = Boolean(imageProps.src) && !imgFailed;

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors">
      <div>
        {detailPath ? (
          <Link
            to={detailPath}
            className="block aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-100"
          >
            {showImage ? (
              <img
                src={imageProps.src}
                srcSet={imageProps.srcSet}
                sizes={imageProps.sizes}
                alt={product.name || 'Product'}
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                <FiPackage className="text-2xl" />
                <span className="text-xs font-medium">No image</span>
              </div>
            )}
          </Link>
        ) : (
          <div className="block aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-100">
            {showImage ? (
              <img
                src={imageProps.src}
                srcSet={imageProps.srcSet}
                sizes={imageProps.sizes}
                alt={product.name || 'Product'}
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                <FiPackage className="text-2xl" />
                <span className="text-xs font-medium">No image</span>
              </div>
            )}
          </div>
        )}

        <div className="p-5">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {product.category || 'Uncategorized'}
          </span>
          <h2 className="text-lg font-semibold mt-1 text-slate-900">
            {detailPath ? (
              <Link to={detailPath} className="hover:underline">
                {product.name}
              </Link>
            ) : (
              product.name
            )}
          </h2>
          <p className="text-sm text-slate-600 mt-2 line-clamp-3">
            {product.description}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <p className="font-bold text-slate-900 tabular-nums">
            KES {priceKes.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500">
            {inStock ? `${stockQty} in stock` : 'Out of stock'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addItem(product, 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 text-slate-800 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40"
            title="Add to cart"
          >
            <FiShoppingCart /> Add
          </button>

          {detailPath ? (
            <Link
              to={detailPath}
              className="rounded-lg bg-slate-900 text-white px-3.5 py-2 text-sm font-medium hover:bg-slate-800"
            >
              View
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="rounded-lg bg-slate-900 text-white px-3.5 py-2 text-sm font-medium opacity-40"
            >
              View
            </button>
          )}
        </div>
      </div>
    </article>
  );
}