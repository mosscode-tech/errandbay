import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiPackage } from 'react-icons/fi';
import { apiRequest } from '../api/client.js';
import SEO from '../components/SEO.jsx';
import ParcelQuoteFields from '../components/parcel/ParcelQuoteFields.jsx';
import ParcelBookingBanner from '../components/parcel/ParcelBookingBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { trackEvent } from '../utils/analytics.js';

export default function ParcelBookingPage() {
  const { token, user } = useAuth();

  const [zones, setZones] = useState([]);
  const [zoneCode, setZoneCode] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [fragile, setFragile] = useState(false);

  const [senderPhone, setSenderPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [pickupNotes, setPickupNotes] = useState('');
  const [dropoffNotes, setDropoffNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    if (user?.phone && !senderPhone) setSenderPhone(user.phone);
  }, [user, senderPhone]);

  useEffect(() => {
    let active = true;
    apiRequest('/api/parcels/zones')
      .then((data) => {
        if (!active) return;
        const list = data.zones || [];
        setZones(list);
        if (list[0]) setZoneCode(list[0].code);
      })
      .catch((err) => {
        if (active) toast.error(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const estimatedFee = useMemo(() => {
    const zone = zones.find((z) => z.code === zoneCode);
    if (!zone) return 0;
    const cleanWeight = Math.max(0.5, Number(weightKg) || 1);
    return (
      Number(zone.baseKes || 0) +
      Math.round(cleanWeight * Number(zone.perKgKes || 0)) +
      (fragile ? Number(zone.fragileFeeKes || 0) : 0)
    );
  }, [zones, zoneCode, weightKg, fragile]);

  async function handleBookParcel(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const data = await apiRequest('/api/parcels', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          zoneCode,
          weightKg: Number(weightKg) || 1,
          fragile,
          senderPhone: senderPhone.trim() || null,
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          pickupNotes: pickupNotes.trim() || null,
          dropoffNotes: dropoffNotes.trim() || null,
        }),
      });
      setBooking(data.parcel);
      trackEvent('parcel_booking_started', {
        currency: 'KES',
        value: Number(data.parcel.feeKes),
        tracking_code: data.parcel.trackingCode,
      });
      toast.success(`Parcel booked · ${data.parcel.trackingCode}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-7">
      <SEO
        title="Send a Parcel | ErrandBay"
        description="Book a local parcel delivery with instant zone pricing and tracking."
      />

      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Send a Parcel</h1>
          <p className="text-xs text-slate-500">
            {user ? `Linked to ${user.fullName} (${user.phone})` : 'Guest booking · live tracking'}
          </p>
        </div>
        <FiPackage className="text-xl text-slate-500" />
      </div>

      <form
        onSubmit={handleBookParcel}
        className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="space-y-3">
          <ParcelQuoteFields
            zones={zones}
            zoneCode={zoneCode}
            weightKg={weightKg}
            fragile={fragile}
            onZoneChange={setZoneCode}
            onWeightChange={setWeightKg}
            onFragileChange={setFragile}
          />

          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Estimated Fee</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              KES {estimatedFee.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Recipient name *"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="tel"
              required
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder="Recipient phone *"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <input
            type="tel"
            value={senderPhone}
            onChange={(e) => setSenderPhone(e.target.value)}
            placeholder="Sender phone (optional)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={pickupNotes}
              onChange={(e) => setPickupNotes(e.target.value)}
              placeholder="Pickup notes"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={dropoffNotes}
              onChange={(e) => setDropoffNotes(e.target.value)}
              placeholder="Drop-off notes"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !zoneCode}
            className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </div>
      </form>

      <ParcelBookingBanner booking={booking} isLoggedIn={Boolean(user)} />
    </main>
  );
}