const STATUS_FILTERS = [
  'all',
  'Order Confirmed',
  'Awaiting Rider Pickup',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function ShipmentFilters({
  query,
  typeFilter,
  statusFilter,
  onQueryChange,
  onTypeChange,
  onStatusChange,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search code, order #, customer, or recipient..."
        className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
      />
      <select
        value={typeFilter}
        onChange={(e) => onTypeChange(e.target.value)}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
      >
        <option value="all">All types</option>
        <option value="order">Orders</option>
        <option value="parcel">Parcels</option>
      </select>
      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
      >
        {STATUS_FILTERS.map((st) => (
          <option key={st} value={st}>
            {st === 'all' ? 'All statuses' : st}
          </option>
        ))}
      </select>
    </div>
  );
}