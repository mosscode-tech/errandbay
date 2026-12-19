export default function ParcelQuoteFields({
  zones,
  zoneCode,
  weightKg,
  fragile,
  onZoneChange,
  onWeightChange,
  onFragileChange,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-slate-600 mb-1">Zone</label>
        <select
          value={zoneCode}
          onChange={(e) => onZoneChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          {zones.map((z) => (
            <option key={z.code} value={z.code}>
              {z.label} (KES {z.baseKes})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Weight (kg)</label>
        <input
          type="number"
          step="0.5"
          min="0.5"
          value={weightKg}
          onChange={(e) => onWeightChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <label className="sm:col-span-3 flex items-center gap-2 text-xs text-slate-700">
        <input
          type="checkbox"
          checked={fragile}
          onChange={(e) => onFragileChange(e.target.checked)}
          className="rounded border-slate-300"
        />
        Fragile handling
      </label>
    </div>
  );
}