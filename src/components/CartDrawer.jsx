import { useEffect } from 'react';
import { FiX, FiMinus, FiPlus, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../context/CartContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

function resolveImageUrl(rawUrl) {
  if (!rawUrl) return '';
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return rawUrl.startsWith('/') ? rawUrl : `${API_URL}/${rawUrl}`;
}

export default function CartDrawer({ isOpen, onClose, onCheckout }) {
  const { items, totalCount, subtotalKes, updateQuantity, removeItem, clearCart } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose?.();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FiShoppingBag className="text-slate-700 text-lg" />
            <h2 className="text-lg font-semibold text-slate-900">
              Your Cart ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-slate-600 font-medium">Your cart is currently empty</p>
              <p className="text-sm text-slate-400 mt-1">
                Add items from the store to get started.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const lineTotal = Number(item.priceKes) * Number(item.quantity);
              const atMaxStock =
                item.stockQty != null && Number(item.quantity) >= Number(item.stockQty);
              const thumbSrc = resolveImageUrl(item.imageUrl || item.image_url);

              return (
                <div key={item.id} className="py-4 flex items-start justify-between gap-3">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {thumbSrc ? (
                      <img
                        src={thumbSrc}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FiShoppingBag className="text-slate-400 text-lg" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-slate-900 truncate">{item.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      KES {Number(item.priceKes).toLocaleString()} each
                    </p>

                    {/* Quantity controls */}
                    <div className="mt-3 inline-flex items-center rounded-lg border border-slate-300 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-1.5 text-slate-700 hover:bg-slate-200/70 rounded-l-lg"
                      >
                        <FiMinus className="text-xs" />
                      </button>
                      <span className="px-3 text-sm font-medium text-slate-900 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={atMaxStock}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-1.5 text-slate-700 hover:bg-slate-200/70 rounded-r-lg disabled:opacity-40"
                      >
                        <FiPlus className="text-xs" />
                      </button>
                    </div>
                  </div>

                  {/* Line price + remove */}
                  <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                    <p className="font-semibold text-sm text-slate-900 tabular-nums">
                      KES {lineTotal.toLocaleString()}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 mt-3"
                    >
                      <FiTrash2 /> Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer with subtotal & actions */}
        {items.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Subtotal</span>
              <span className="text-xl font-bold text-slate-900 tabular-nums">
                KES {Number(subtotalKes).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onCheckout?.();
                }}
                className="flex-1 rounded-lg bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}