import { Link } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
import CopyTrackingBox from '../CopyTrackingBox.jsx';

export default function ParcelBookingBanner({ booking, isLoggedIn }) {
  if (!booking) return null;

  return (
    <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FiCheckCircle className="text-emerald-600 text-lg shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-emerald-950">Parcel Booked</span>
            <span className="text-emerald-800 ml-2">
              {booking.zone} · {booking.weightKg} kg · KES{' '}
              {Number(booking.feeKes).toLocaleString()}
            </span>
          </div>
        </div>
        <Link
          to={isLoggedIn ? '/track' : `/track?code=${encodeURIComponent(booking.trackingCode)}`}
          className="rounded-lg bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-medium hover:bg-emerald-800"
        >
          Track
        </Link>
      </div>
      <CopyTrackingBox code={booking.trackingCode} />
    </div>
  );
}