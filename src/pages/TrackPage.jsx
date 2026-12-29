import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiRefreshCw, FiSearch } from 'react-icons/fi';
import SEO from '../components/SEO.jsx';
import CopyTrackingBox from '../components/CopyTrackingBox.jsx';
import ShipmentTimeline from '../components/ShipmentTimeline.jsx';
import MyShipmentsList from '../components/tracking/MyShipmentsList.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function TrackPage() {
  const { token, user, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();

  const [code, setCode] = useState(() => (searchParams.get('code') || '').toUpperCase());
  const [shipment, setShipment] = useState(null);
  const [searching, setSearching] = useState(false);

  const [orders, setOrders] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loadingMine, setLoadingMine] = useState(false);

  const mountedRef = useRef(true);
  const lookupSeqRef = useRef(0);
  const mineSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      lookupSeqRef.current += 1;
      mineSeqRef.current += 1;
    };
  }, []);

  const lookupShipment = useCallback(async (rawCode) => {
    const cleanCode = String(rawCode || '').trim().toUpperCase();
    if (!cleanCode) return;

    const seq = ++lookupSeqRef.current;
    setSearching(true);
    try {
      const res = await fetch(`${API_URL}/api/track/${encodeURIComponent(cleanCode)}`);
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current || seq !== lookupSeqRef.current) return;
      if (!res.ok) throw new Error(data.error || 'Tracking code not found');
      setShipment(data.shipment || data);
    } catch (err) {
      if (!mountedRef.current || seq !== lookupSeqRef.current) return;
      setShipment(null);
      toast.error(err.message);
    } finally {
      if (mountedRef.current && seq === lookupSeqRef.current) {
        setSearching(false);
      }
    }
  }, []);

  const loadMine = useCallback(async () => {
    if (!token) return;
    const seq = ++mineSeqRef.current;
    setLoadingMine(true);
    try {
      const [ordersRes, parcelsRes] = await Promise.all([
        fetch(`${API_URL}/api/orders/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/parcels/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const ordersData = await ordersRes.json().catch(() => ({}));
      const parcelsData = await parcelsRes.json().catch(() => ({}));
      if (!mountedRef.current || seq !== mineSeqRef.current) return;

      if (ordersRes.ok) setOrders(ordersData.orders || []);
      if (parcelsRes.ok) setParcels(parcelsData.parcels || []);
    } catch {
      if (mountedRef.current && seq === mineSeqRef.current) {
        toast.error('Could not load your shipments');
      }
    } finally {
      if (mountedRef.current && seq === mineSeqRef.current) {
        setLoadingMine(false);
      }
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadMine();
    } else {
      setOrders([]);
      setParcels([]);
    }
  }, [token, loadMine]);

  useEffect(() => {
    const paramCode = searchParams.get('code');
    if (paramCode) {
      setCode(paramCode.toUpperCase());
      lookupShipment(paramCode);
    }
  }, [searchParams, lookupShipment]);

  function handleGuestSubmit(e) {
    e.preventDefault();
    lookupShipment(code);
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEO
        title="Track Order or Parcel | ErrandBay"
        description="Track your ErrandBay order or local parcel delivery."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Track Shipment
          </h1>
          <p className="text-sm text-slate-500">
            {user
              ? `Showing orders & parcels for ${user.fullName} (${user.phone}).`
              : 'Enter your tracking code to check live status.'}
          </p>
        </div>

        {user && (
          <button
            type="button"
            onClick={loadMine}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium hover:bg-slate-50"
          >
            <FiRefreshCw className={loadingMine ? 'animate-spin' : ''} />
            Refresh My Orders
          </button>
        )}
      </div>

      {authLoading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">
          Checking account session...
        </div>
      ) : user ? (
        <MyShipmentsList orders={orders} parcels={parcels} loading={loadingMine} />
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handleGuestSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter tracking code (e.g. EB-123456)"
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-mono"
            />
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
            >
              <FiSearch /> {searching ? 'Tracking...' : 'Track'}
            </button>
          </form>

          {shipment && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">Shipment Status</h2>
                <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-medium">
                  {shipment.status}
                </span>
              </div>
              <CopyTrackingBox code={shipment.trackingCode || shipment.tracking_code || code} />
              {Array.isArray(shipment.timeline) && shipment.timeline.length > 0 && (
                <div className="border-t border-slate-200 pt-4">
                  <ShipmentTimeline events={shipment.timeline} />
                </div>
              )}
            </div>
          )}

          <p className="text-sm text-slate-500">
            Have an account?{' '}
            <Link to="/login" className="font-medium text-slate-900 underline">
              Sign in
            </Link>{' '}
            to view all your orders without entering tracking codes.
          </p>
        </div>
      )}
    </main>
  );
}