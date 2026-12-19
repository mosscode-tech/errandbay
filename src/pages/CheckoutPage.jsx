import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiShoppingBag } from 'react-icons/fi';
import SEO from '../components/SEO.jsx';
import PhoneField from '../components/PhoneField.jsx';
import CopyTrackingBox from '../components/CopyTrackingBox.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function CheckoutPage() {
  const { items, subtotalKes, clearCart } = useCart();
  const { token, user } = useAuth();

  const [zones, setZones] = useState([]);
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [zoneCode, setZoneCode] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [fragile, setFragile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user?.fullName && !customerName) setCustomerName(user.fullName);
    if (user?.phone && !customerPhone) setCustomerPhone(user.phone);
  }, [user, customerName, customerPhone]);

  useEffect(() => {
    fetch(`${API_URL}/api/parcels/zones`)
      .then((res) => res.json())
      .then((data) => setZones(data.zones || []))
      .catch(() => {});
  }, []);

  const selectedZone = zones.find((z) => z.code === zoneCode);
  const estimatedDeliveryFee = selectedZone
    ? selectedZone.baseKes +
      Math.round(Math.max(0.5, Number(weightKg) || 1) * selectedZone.perKgKes) +
      (fragile ? selectedZone.fragileFeeKes : 0)
    : 0;
  const estimatedTotal = Number(subtotalKes) + estimatedDeliveryFee;

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName,
          customerPhone,
          zoneCode: zoneCode || null,
          weightKg: Number(weightKg) || 1,
          fragile,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Checkout failed');

      setConfirmedOrder(data.order);
      clearCart();
      toast.success(`Order ${data.order.orderNumber} confirmed`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <SEO
        title="Checkout | ErrandBay"
        description="Complete your ErrandBay order and receive a live shipment tracking code."
      />

      {confirmedOrder ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <FiCheckCircle className="text-4xl text-emerald-600 mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900">Order Confirmed</h1>
          <p className="text-slate-600">
            Order <span className="font-semibold">{confirmedOrder.orderNumber}</span> is queued for
            dispatch.
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-sm mx-auto text-sm space-y-3">
            <CopyTrackingBox code={confirmedOrder.trackingCode} />
            <p>
              Total: <strong>KES {Number(confirmedOrder.totalKes).toLocaleString()}</strong>
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to={
                user
                  ? '/track'
                  : `/track?code=${encodeURIComponent(confirmedOrder.trackingCode)}`
              }
              className="rounded-lg bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800"
            >
              Track Shipment
            </Link>
            <Link
              to="/shop"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Back to Shop
            </Link>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <FiShoppingBag className="text-3xl text-slate-400 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Your cart is empty</h1>
          <Link
            to="/shop"
            className="inline-block rounded-lg bg-slate-900 text-white px-4 py-2.5 text-sm font-medium"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <form
            onSubmit={handleSubmit}
            className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
            <p className="text-sm text-slate-500">
              {user
                ? `Linking order to ${user.fullName} (${user.phone}).`
                : 'Guest checkout active—optional account sign-in links history.'}
            </p>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <PhoneField value={customerPhone} onChange={setCustomerPhone} />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Delivery Zone (Optional)
              </label>
              <select
                value={zoneCode}
                onChange={(e) => setZoneCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="">Pickup / No Zone Fee</option>
                {zones.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.label} (Base KES {z.baseKes})
                  </option>
                ))}
              </select>
            </div>

            {zoneCode && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 pt-6 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={fragile}
                    onChange={(e) => setFragile(e.target.checked)}
                  />
                  Fragile handling
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-slate-900 text-white py-3 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? 'Placing Order...' : `Place Order · KES ${estimatedTotal.toLocaleString()}`}
            </button>
          </form>

          <aside className="bg-white border border-slate-200 rounded-2xl p-6 h-fit space-y-3">
            <h2 className="font-semibold text-lg text-slate-900">Order Summary</h2>
            <ul className="divide-y divide-slate-100 text-sm">
              {items.map((item) => (
                <li key={item.id} className="py-2 flex justify-between gap-2">
                  <span className="text-slate-700">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium tabular-nums">
                    KES {(Number(item.priceKes) * Number(item.quantity)).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span className="tabular-nums">KES {Number(subtotalKes).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery</span>
                <span className="tabular-nums">KES {estimatedDeliveryFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1">
                <span>Total</span>
                <span className="tabular-nums">KES {estimatedTotal.toLocaleString()}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}