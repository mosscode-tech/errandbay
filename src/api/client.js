const API_URL = (import.meta.env.VITE_API_URL ||
  'https://api.errandbay.co.ke'
  //  'http://localhost:5000/'
  ).replace(/\/$/, '');

export async function apiRequest(path, options = {}) {
  const { headers, ...rest } = options;
  const isFormData =
    typeof FormData !== 'undefined' && rest.body instanceof FormData;

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}
