const STATUS_OPTIONS = [
  'Order Confirmed',
  'Awaiting Rider Pickup',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function ShipmentsTable({
  shipments,
  loading,
  statusDrafts,
  onStatusChange,
  onSaveStatus,
  onInspectDetails,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th className="py-3 px-4">Code</th>
            <th className="py-3 px-4">Type</th>
            <th className="py-3 px-4">Summary</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {shipments.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                {loading ? 'Loading shipments...' : 'No shipments found.'}
              </td>
            </tr>
          ) : (
            shipments.map((s) => (
              <tr key={s.trackingCode}>
                <td className="py-3 px-4 font-semibold">{s.trackingCode}</td>
                <td className="py-3 px-4 capitalize">{s.shipmentType}</td>
                <td className="py-3 px-4 text-slate-600">
                  {s.shipmentType === 'order'
                    ? `${s.orderNumber} · ${s.customerName} (KES ${Number(s.orderTotalKes || 0).toLocaleString()})`
                    : `${s.zoneLabel || 'Zone'} · ${s.parcelRecipient} (KES ${Number(s.parcelFeeKes || 0).toLocaleString()})`}
                </td>
                <td className="py-3 px-4">
                  <select
                    value={statusDrafts[s.trackingCode] || s.status}
                    onChange={(e) => onStatusChange(s.trackingCode, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectDetails?.(s.trackingCode)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveStatus(s.trackingCode)}
                      className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-medium hover:bg-slate-800"
                    >
                      Save
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}