function formatEventDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}

export default function ShipmentTimeline({
  events = [],
  title = 'Timeline',
  emptyText = 'No status events recorded yet.',
}) {
  const list = Array.isArray(events) ? events : [];

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      {list.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyText}</p>
      ) : (
        <ol className="relative ml-1.5 space-y-3 border-l border-slate-200">
          {list.map((event, index) => {
            const isLatest = index === list.length - 1;
            const formattedDate = formatEventDate(event.createdAt);
            const actorLabel = event.actorName || (event.actorRole ? 'System' : '');
            return (
              <li
                key={event.id ?? `${event.status || 'event'}-${event.createdAt || index}-${index}`}
                className="ml-4"
              >
                <span
                  className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white ${
                    isLatest ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900">{event.status}</span>
                  {formattedDate && (
                    <time dateTime={event.createdAt} className="text-xs text-slate-500">
                      {formattedDate}
                    </time>
                  )}
                </div>
                {event.note && <p className="mt-0.5 text-xs text-slate-600">{event.note}</p>}
                {actorLabel && (
                  <p className="mt-0.5 text-xs text-slate-400">
                    By {actorLabel}
                    {event.actorRole && event.actorRole !== 'system'
                      ? ` (${event.actorRole})`
                      : ''}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
