import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiMapPin, FiPackage, FiShield } from 'react-icons/fi';
import { apiRequest } from '../api/client.js';
import SEO from '../components/SEO.jsx';
import ParcelBookingBanner from '../components/parcel/ParcelBookingBanner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { trackEvent } from '../utils/analytics.js';

const SERVICE_MODES = [
  { value: 'AGENT_TO_AGENT', label: 'Agent → Agent' },
  { value: 'AGENT_TO_DOOR', label: 'Agent → Door' },
  { value: 'DOOR_TO_AGENT', label: 'Door → Agent' },
  { value: 'DOOR_TO_DOOR', label: 'Door → Door' },
];

export default function ParcelBookingPage() {
  const { token, user } = useAuth();

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [zones, setZones] = useState([]);
  const [agents, setAgents] = useState([]);
  const [sizeTiers, setSizeTiers] = useState([]);

  const [originZoneId, setOriginZoneId] = useState('');
  const [destinationZoneId, setDestinationZoneId] = useState('');
  const [serviceMode, setServiceMode] = useState('AGENT_TO_AGENT');
  const [sizeTierId, setSizeTierId] = useState('');
  const [declaredValueKes, setDeclaredValueKes] = useState('0');
  const [dropoffAgentId, setDropoffAgentId] = useState('');
  const [pickupAgentId, setPickupAgentId] = useState('');

  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoting, setQuoting] = useState(false);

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
    const controller = new AbortController();
    setLoadingOptions(true);
    apiRequest('/api/parcels/options', { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        const zoneList = data.zones || [];
        const agentList = data.agents || [];
        const sizeList = data.sizeTiers || [];

        setZones(zoneList);
        setAgents(agentList);
        setSizeTiers(sizeList);

        if (zoneList[0]) {
          setOriginZoneId(zoneList[0].id);
          setDestinationZoneId(zoneList[1]?.id || zoneList[0].id);
        }
        if (sizeList[0]) setSizeTierId(sizeList[0].id);
      })
      .catch((err) => {
        if (active && err?.name !== 'AbortError') toast.error(err.message);
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const needsDropoffAgent =
    serviceMode === 'AGENT_TO_AGENT' || serviceMode === 'AGENT_TO_DOOR';
  const needsPickupAgent =
    serviceMode === 'AGENT_TO_AGENT' || serviceMode === 'DOOR_TO_AGENT';

  const dropoffAgents = useMemo(
    () =>
      agents.filter(
        (a) => a.zoneId === originZoneId && a.supportsDropoff !== false
      ),
    [agents, originZoneId]
  );

  const pickupAgents = useMemo(
    () =>
      agents.filter(
        (a) => a.zoneId === destinationZoneId && a.supportsPickup !== false
      ),
    [agents, destinationZoneId]
  );

  // Keep selected agents valid when zone or mode changes
  useEffect(() => {
    if (!needsDropoffAgent) {
      setDropoffAgentId('');
    } else if (!dropoffAgents.some((a) => a.id === dropoffAgentId)) {
      setDropoffAgentId(dropoffAgents[0]?.id || '');
    }
  }, [needsDropoffAgent, dropoffAgents, dropoffAgentId]);

  useEffect(() => {
    if (!needsPickupAgent) {
      setPickupAgentId('');
    } else if (!pickupAgents.some((a) => a.id === pickupAgentId)) {
      setPickupAgentId(pickupAgents[0]?.id || '');
    }
  }, [needsPickupAgent, pickupAgents, pickupAgentId]);

  // Fetch authoritative server-side quote whenever inputs change
  useEffect(() => {
    if (!originZoneId || !destinationZoneId || !sizeTierId) {
      setQuote(null);
      setQuoteError('');
      setQuoting(false);
      return undefined;
    }

    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setQuoting(true);
      setQuoteError('');
      apiRequest('/api/parcels/quote', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          originZoneId,
          destinationZoneId,
          sizeTierId,
          serviceMode,
          declaredValueKes: Number(declaredValueKes) || 0,
          dropoffAgentId: needsDropoffAgent ? dropoffAgentId || null : null,
          pickupAgentId: needsPickupAgent ? pickupAgentId || null : null,
        }),
      })
        .then((data) => {
          if (active) setQuote(data.quote || null);
        })
        .catch((err) => {
          if (!active || err?.name === 'AbortError') return;
          setQuote(null);
          setQuoteError(err.message);
        })
        .finally(() => {
          if (active) setQuoting(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    originZoneId,
    destinationZoneId,
    sizeTierId,
    serviceMode,
    declaredValueKes,
    dropoffAgentId,
    pickupAgentId,
    needsDropoffAgent,
    needsPickupAgent,
  ]);

  async function handleBookParcel(e) {
    e.preventDefault();
    if (!quote) {
      toast.error(quoteError || 'Please wait for a valid quote before booking');
      return;
    }
    if (needsDropoffAgent && !dropoffAgentId) {
      toast.error('Please select a drop-off agent in the origin zone');
      return;
    }
    if (needsPickupAgent && !pickupAgentId) {
      toast.error('Please select a pickup agent in the destination zone');
      return;
    }

    setSubmitting(true);
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const data = await apiRequest('/api/parcels', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          originZoneId,
          destinationZoneId,
          sizeTierId,
          serviceMode,
          declaredValueKes: Number(declaredValueKes) || 0,
          dropoffAgentId: needsDropoffAgent ? dropoffAgentId || null : null,
          pickupAgentId: needsPickupAgent ? pickupAgentId || null : null,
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
        value: Number(data.parcel.totalFeeKes ?? data.parcel.feeKes ?? 0),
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
        description="Book a Kenyan parcel delivery with size & value pricing and agent pickup/drop-off points."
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

      {loadingOptions ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          Loading routes, sizes, and agent points...
        </div>
      ) : (
        <form
          onSubmit={handleBookParcel}
          className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {/* Left: Route, Agent Points, Size & Declared Value */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">From Zone</label>
                <select
                  required
                  value={originZoneId}
                  onChange={(e) => setOriginZoneId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">To Zone</label>
                <select
                  required
                  value={destinationZoneId}
                  onChange={(e) => setDestinationZoneId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Service Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {SERVICE_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setServiceMode(m.value)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium border transition ${
                      serviceMode === m.value
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {needsDropoffAgent && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <FiMapPin /> Drop-off Agent (Origin)
                </label>
                <select
                  required
                  value={dropoffAgentId}
                  onChange={(e) => setDropoffAgentId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {dropoffAgents.length === 0 ? (
                    <option value="">No drop-off agents in this zone</option>
                  ) : (
                    dropoffAgents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.businessName} — {a.addressLine}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            {needsPickupAgent && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <FiMapPin /> Pickup Agent (Destination)
                </label>
                <select
                  required
                  value={pickupAgentId}
                  onChange={(e) => setPickupAgentId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {pickupAgents.length === 0 ? (
                    <option value="">No pickup agents in this zone</option>
                  ) : (
                    pickupAgents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.businessName} — {a.addressLine}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Parcel Size</label>
              <div className="grid grid-cols-2 gap-2">
                {sizeTiers.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeTierId(s.id)}
                    className={`text-left rounded-lg px-3 py-2 border transition ${
                      sizeTierId === s.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold">{s.code}</p>
                    <p className="text-[11px] opacity-80 truncate">{s.label}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Declared Parcel Value (KES)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={declaredValueKes}
                onChange={(e) => setDeclaredValueKes(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {/* Live Server Quote Breakdown */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 space-y-1.5">
              {quoting ? (
                <p className="text-xs text-slate-500">Calculating quote...</p>
              ) : quote ? (
                <>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Base route &amp; handling</span>
                    <span className="tabular-nums">KES {Number(quote.baseFeeKes).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Value protection fee</span>
                    <span className="tabular-nums">KES {Number(quote.valueFeeKes).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1.5 border-t border-slate-200">
                    <span className="text-xs font-semibold text-slate-700">
                      Total ({quote.estimatedHours}h est.)
                    </span>
                    <span className="text-lg font-bold text-slate-900 tabular-nums">
                      KES {Number(quote.totalFeeKes).toLocaleString()}
                    </span>
                  </div>
                  {quote.requiresOtp && (
                    <p className="text-[11px] text-amber-700 flex items-center gap-1 pt-0.5">
                      <FiShield /> High-value parcel: OTP required at pickup
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-rose-600">
                  {quoteError || 'Select a route and size to see pricing.'}
                </p>
              )}
            </div>
          </div>

          {/* Right: Recipient & Notes */}
          <div className="space-y-3.5">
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
                placeholder="Drop-off / pickup notes"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={dropoffNotes}
                onChange={(e) => setDropoffNotes(e.target.value)}
                placeholder="Delivery instructions"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || quoting || !quote}
              className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? 'Booking...' : 'Book Parcel'}
            </button>
          </div>
        </form>
      )}

      <ParcelBookingBanner booking={booking} isLoggedIn={Boolean(user)} />
    </main>
  );
}