export function normalizePhone(raw) {
  const digits = String(raw || '').replace(/[^\d+]/g, '');
  if (!digits) return '';

  if (digits.startsWith('+254')) return digits;
  if (digits.startsWith('254')) return `+${digits}`;
  if (digits.startsWith('0') && digits.length === 10) {
    return `+254${digits.slice(1)}`;
  }
  return digits;
}

export function validatePhone(raw) {
  const normalized = normalizePhone(raw);
  // Kenya mobile: +254 followed by 7 or 1 + 8 digits (13 chars total)
  const kenyaRegex = /^\+254[17]\d{8}$/;
  if (kenyaRegex.test(normalized)) {
    return { valid: true, normalized, message: '' };
  }
  return {
    valid: false,
    normalized,
    message: 'Enter a valid 10-digit Kenyan phone (07.../01...) or +2547.../2547...',
  };
}

export function isEmailLike(value) {
  return String(value || '').includes('@');
}