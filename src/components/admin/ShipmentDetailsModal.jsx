import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import CopyTrackingBox from '../CopyTrackingBox.jsx';
import ShipmentTimeline from '../ShipmentTimeline.jsx';

export default function ShipmentDetailsModal({
  details,
  loading,
  savingPayment,
  onUpdatePayment,
  onClose,
}) {
  const [paymentDraft, setPaymentDraft] = useState(null);

  if (!loading && !details) return null;

  const currentPayment = paymentDraft ?? details?.paymentStatus ?? 'pending';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {loading
                ? 'Loading Shipment Details...'
                : details.shipmentType === 'order'
                  ? `Order ${details.orderNumber}`
                  : 'Parcel Details'}
            </h2>
            {!loading && details && (
              <p className="text-xs text-slate-500 mt-0.5">
                Status: <span className="font-semibold text-slate-700">{details.status}</span>
                {details.zoneLabel ? ` · ${details.zoneLabel}` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500 py-6 text-center">Fetching full record...</p>
        ) : (
          <>
            <CopyTrackingBox code={details.trackingCode} />

            {details.shipmentType === 'order' ? (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div>
                    <span className="text-xs text-slate-500 block">Customer</span>
                    <span className="font-medium text-slate-900">{details.customerName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Phone</span>
                    <span className="font-mono text-slate-900">{details.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Payment Status</span>
                    <div className="flex items-center gap-2 mt-1">
                      <select
                        value={currentPayment}
                        onChange={(e) => setPaymentDraft(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white capitalize"
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="refunded">refunded</option>
                      </select>
                      <button
                        type="button"
                        disabled={savingPayment}
                        onClick={() => onUpdatePayment?.(details.trackingCode, currentPayment)}
                        className="rounded-lg bg-slate-900 text-white px-2.5 py-1 text-xs font-medium hover:bg-slate-800 disabled:opacity-50"
                      >
                        {savingPayment ? 'Saving...' : 'Update'}
                      </button>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Placed</span>
                    <span className="text-slate-700">
                      {details.orderCreatedAt
                        ? new Date(details.orderCreatedAt).toLocaleString()
                        : '—'}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Items ({details.items?.length || 0})
                  </h3>
                  <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-4">
                    {(details.items || []).map((item) => (
                      <li key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} × KES {Number(item.unitPriceKes).toLocaleString()}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums">
                          KES {Number(item.lineTotalKes).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-200 pt-3 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="tabular-nums">
                      KES {Number(details.subtotalKes || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Delivery Fee</span>
                    <span className="tabular-nums">
                      KES {Number(details.deliveryFeeKes || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-1">
                    <span>Total</span>
                    <span className="tabular-nums">
                      KES {Number(details.totalKes || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div>
                    <span className="text-xs text-slate-500 block">Recipient</span>
                    <span className="font-medium text-slate-900">{details.recipientName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Recipient Phone</span>
                    <span className="font-mono text-slate-900">{details.recipientPhone}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Sender Phone</span>
                    <span className="font-mono text-slate-900">
                      {details.senderPhone || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Weight / Fragile</span>
                    <span className="text-slate-900">
                      {details.weightKg} kg · {details.fragile ? 'Fragile' : 'Standard'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Pickup Notes</span>
                    <span className="text-slate-700">{details.pickupNotes || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Drop-off Notes</span>
                    <span className="text-slate-700">{details.dropoffNotes || '—'}</span>
                  </div>
                </div>
                <div className="flex justify-between font-bold text-base pt-1">
                  <span>Parcel Fee</span>
                  <span className="tabular-nums">
                    KES {Number(details.feeKes || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 pt-4">
              <ShipmentTimeline events={details.timeline} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}