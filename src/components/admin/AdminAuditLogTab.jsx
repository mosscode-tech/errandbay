import { useCallback, useEffect, useRef, useState } from "react";

function formatAuditDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function AdminAuditLogTab({ apiUrl, token }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const loadSeqRef = useRef(0);

  useEffect(
    () => () => {
      loadSeqRef.current += 1;
    },
    [],
  );

  const loadEntries = useCallback(async () => {
    if (!token) return;
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch(`${apiUrl}/api/admin/audit-log?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (seq !== loadSeqRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to load audit log");
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      setLoadError(err.message);
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th className="py-3 px-4">When</th>
            <th className="py-3 px-4">Actor</th>
            <th className="py-3 px-4">Action</th>
            <th className="py-3 px-4">Entity</th>
            <th className="py-3 px-4">Summary</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                Loading audit log...
              </td>
            </tr>
          ) : loadError ? (
            <tr>
              <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                <p>{loadError}</p>
                <button
                  type="button"
                  onClick={loadEntries}
                  className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Retry
                </button>
              </td>
            </tr>
          ) : entries.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                No audit log entries yet.
              </td>
            </tr>
          ) : (
            entries.map((entry) => (
              <tr key={entry.id}>
                <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                  {formatAuditDate(entry.createdAt)}
                </td>
                <td className="py-3 px-4 text-slate-700">
                  <span className="font-medium">{entry.actorName}</span>
                  <span className="block text-xs text-slate-500 capitalize">
                    {entry.actorRole}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-slate-700">
                  {entry.action}
                </td>
                <td className="py-3 px-4 text-slate-600">
                  <span className="capitalize">{entry.entityType}</span>
                  {entry.entityId && (
                    <span className="block text-xs text-slate-400 break-all">
                      {entry.entityId}
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-slate-700">{entry.summary}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
