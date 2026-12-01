import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { haptic, tg } from './tg.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // [{product_id, quantity, product}]
  const [loading, setLoading] = useState(true);
  const seq = useRef({}); // har bir tovar uchun oxirgi so'rov raqami
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    api.cart().then(setItems).catch((e) => console.error(e)).finally(() => setLoading(false));
  }, []);

  const setQuantity = useCallback(async (product, quantity) => {
    const id = product.id;
    const prev = itemsRef.current;
    // Optimistik yangilash
    setItems((cur) => {
      const exists = cur.find((i) => i.product_id === id);
      if (quantity <= 0) return cur.filter((i) => i.product_id !== id);
      if (exists) return cur.map((i) => (i.product_id === id ? { ...i, quantity } : i));
      return [...cur, { product_id: id, quantity, product }];
    });
    const wasInCart = prev.some((i) => i.product_id === id);
    const mySeq = (seq.current[id] = (seq.current[id] || 0) + 1);

    try {
      let server;
      if (quantity <= 0) server = await api.removeFromCart(id);
      else if (wasInCart) server = await api.updateCart(id, quantity);
      else server = await api.addToCart(id, quantity);
      // Faqat eng so'nggi so'rov javobini qabul qilamiz
      if (seq.current[id] === mySeq) setItems(server);
    } catch (e) {
      if (seq.current[id] === mySeq) {
        haptic.error();
        tg?.showAlert ? tg.showAlert(e.message) : alert(e.message);
        api.cart().then(setItems).catch(() => setItems(prev));
      }
    }
  }, []);

  const value = useMemo(() => {
    const qtyOf = (id) => items.find((i) => i.product_id === id)?.quantity || 0;
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const total = items.reduce((s, i) => s + i.quantity * i.product.price, 0);
    return { items, loading, count, total, qtyOf, setQuantity };
  }, [items, loading, setQuantity]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
