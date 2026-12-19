import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiCheck, FiCopy } from 'react-icons/fi';

export default function CopyTrackingBox({ code, label = 'Tracking Code' }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success(`Copied ${code}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy tracking code');
    }
  }

  return (
    <div className="text-left">
      <span className="block text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        title="Click to copy tracking code"
        className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-left hover:border-slate-500 transition-colors"
      >
        <span className="font-mono text-base font-bold text-slate-900 select-all">
          {code}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 shrink-0">
          {copied ? (
            <>
              <FiCheck className="text-emerald-600" /> Copied
            </>
          ) : (
            <>
              <FiCopy /> Copy
            </>
          )}
        </span>
      </button>
    </div>
  );
}
