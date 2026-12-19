import { validatePhone } from '../utils/phone.js';

export default function PhoneField({
  label = 'Phone Number',
  value,
  onChange,
  required = true,
  placeholder = '0712 345 678 or +254712345678',
}) {
  const trimmed = String(value || '').trim();
  const check = trimmed ? validatePhone(trimmed) : { valid: true, message: '' };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label} {required && <span className="text-rose-600">*</span>}
      </label>
      <input
        type="tel"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm ${
          trimmed && !check.valid ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'
        }`}
      />
      {trimmed && !check.valid && (
        <p className="text-xs text-rose-600 mt-1">{check.message}</p>
      )}
    </div>
  );
}