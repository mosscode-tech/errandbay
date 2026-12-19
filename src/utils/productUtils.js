import { apiRequest } from '../api/client.js';

export function getProductIdentifier(product) {
  if (!product || typeof product !== 'object') return '';
  return String(
    product.id ?? product.productId ?? product.product_id ?? product.slug ?? ''
  ).trim();
}

export async function fetchProductById(idOrSlug, options = {}) {
  const cleanId = String(idOrSlug ?? '').trim();
  if (!cleanId || cleanId === 'undefined' || cleanId === 'null') {
    throw new Error('Missing product identifier');
  }
  return apiRequest(`/api/products/${encodeURIComponent(cleanId)}`, options);
}