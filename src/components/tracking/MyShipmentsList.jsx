import { Link } from 'react-router-dom';
import CopyTrackingBox from '../CopyTrackingBox.jsx';
import ShipmentTimeline from '../ShipmentTimeline.jsx';

export default function MyShipmentsList({ orders, parcels, loading }) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">
        Loading your orders and parcels...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Your Orders ({orders.length})</h2>
          <Link to="/shop" className="text-sm font-medium text-slate-700 hover:underline">
            Shop more
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-slate-500">No orders linked to your account yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{order.orderNumber}</span>
                  <span className="rounded-full bg-slate-200 text-slate-800 px-2.5 py-0.5 text-xs font-medium">
                    {order.shipmentStatus || order.paymentStatus}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  Total: <strong>KES {Number(order.totalKes || 0).toLocaleString()}</strong>
                </p>
                {order.trackingCode && <CopyTrackingBox code={order.trackingCode} />}
                {Array.isArray(order.timeline) && order.timeline.length > 0 && (
                  <details className="text-xs">
                    <summary className="cursor-pointer font-medium text-slate-600 hover:text-slate-900">
                      View timeline ({order.timeline.length})
                    </summary>
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <ShipmentTimeline events={order.timeline} />
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Your Parcels ({parcels.length})</h2>
          <Link
            to="/parcel-delivery"
            className="text-sm font-medium text-slate-700 hover:underline"
          >
            Send parcel
          </Link>
        </div>

        {parcels.length === 0 ? (
          <p className="text-sm text-slate-500">No parcels linked to your account yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {parcels.map((parcel) => (
              <div
                key={parcel.id}
                className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    To {parcel.recipientName}
                  </span>
                  <span className="rounded-full bg-slate-200 text-slate-800 px-2.5 py-0.5 text-xs font-medium">
                    {parcel.shipmentStatus || 'Booked'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {parcel.zoneLabel || 'Zone'} ·{' '}
                  <strong>KES {Number(parcel.feeKes || 0).toLocaleString()}</strong>
                </p>
                {parcel.trackingCode && <CopyTrackingBox code={parcel.trackingCode} />}
                {Array.isArray(parcel.timeline) && parcel.timeline.length > 0 && (
                  <details className="text-xs">
                    <summary className="cursor-pointer font-medium text-slate-600 hover:text-slate-900">
                      View timeline ({parcel.timeline.length})
                    </summary>
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <ShipmentTimeline events={parcel.timeline} />
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}