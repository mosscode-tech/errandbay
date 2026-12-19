import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiShoppingCart } from 'react-icons/fi';
import { fetchProductById } from '../utils/productUtils.js';
import SEO from '../components/SEO.jsx';
import { trackEvent } from '../utils/analytics.js';
import { useCart } from '../context/CartContext.jsx';
import { buildCloudinaryUrl } from '../utils/cloudinaryUrl.js';

export default function ProductDetailPage() {
  const { slug, id } = useParams();
  const identifier = slug ?? id ?? '';
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  useEffect(() => {
    const cleanKey = String(identifier).trim();
    if (!cleanKey || cleanKey === 'undefined' || cleanKey === 'null') {
      setError('Product not found');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    fetchProductById(cleanKey)
      .then((data) => {
        if (!active) return;
        const item = data.product;
        setProduct(item);
        trackEvent('view_item', {
          currency: 'KES',
          value: Number(item.priceKes),
          items: [
            {
              item_id: item.id,
              item_name: item.name,
              item_category: item.category,
              price: Number(item.priceKes),
            },
          ],
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        toast.error(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [identifier]);

  function handleAddToCart() {
    if (!product) return;
    addItem(product, 1);
    trackEvent('add_to_cart', {
      currency: 'KES',
      value: Number(product.priceKes),
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.category,
          price: Number(product.priceKes),
          quantity: 1,
        },
      ],
    });
    toast.success(`${product.name} added to cart`);
  }

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 text-slate-500">
        Loading product...
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-rose-600 font-medium">{error || 'Product not found'}</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 mt-4 text-sm font-medium text-slate-700 hover:underline"
        >
          <FiArrowLeft /> Back to Shop
        </Link>
      </main>
    );
  }

  const rawImage = product.imageUrl || product.image_url || '';
  const heroImageUrl = rawImage
    ? buildCloudinaryUrl(rawImage, { width: 900, height: 675, crop: 'fill' })
    : '';

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: heroImageUrl || undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'KES',
      price: Number(product.priceKes),
      availability:
        Number(product.stockQty) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <SEO
        title={`${product.name} | ErrandBay`}
        description={product.description}
        schema={productSchema}
      />

      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <FiArrowLeft /> Back to Shop
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {heroImageUrl && (
          <div className="aspect-[16/10] w-full bg-slate-100 border-b border-slate-100">
            <img
              src={heroImageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-5 sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {product.category}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            {product.name}
          </h1>
          <p className="text-2xl font-bold text-slate-900 mt-4 tabular-nums">
            KES {Number(product.priceKes).toLocaleString()}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {Number(product.stockQty) > 0
              ? `${product.stockQty} available`
              : 'Out of stock'}
          </p>

          <p className="text-slate-600 mt-6 leading-relaxed">
            {product.description}
          </p>

          <button
            type="button"
            disabled={Number(product.stockQty) <= 0}
            onClick={handleAddToCart}
            className="mt-8 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 text-white px-5 py-3 text-sm font-medium hover:bg-slate-800 disabled:opacity-40"
          >
            <FiShoppingCart /> Add to Cart
          </button>
        </div>
      </div>
    </main>
  );
}