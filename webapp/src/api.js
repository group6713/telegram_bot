import { tg } from './tg.js';

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Init-Data': tg?.initData || '',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Xatolik: ${res.status}`);
  return data;
}

export const api = {
  categories: () => request('/categories'),
  products: ({ category, search } = {}) => {
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (search) q.set('search', search);
    return request(`/products?${q}`);
  },
  product: (id) => request(`/products/${id}`),
  cart: () => request('/cart'),
  addToCart: (product_id, quantity) => request('/cart', { method: 'POST', body: { product_id, quantity } }),
  updateCart: (productId, quantity) => request(`/cart/${productId}`, { method: 'PATCH', body: { quantity } }),
  removeFromCart: (productId) => request(`/cart/${productId}`, { method: 'DELETE' }),
};
