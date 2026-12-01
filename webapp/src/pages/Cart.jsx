import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../cart.jsx';
import Img from '../components/Img.jsx';
import QtyControl from '../components/QtyControl.jsx';
import { formatPrice, haptic } from '../tg.js';

export default function Cart() {
  const navigate = useNavigate();
  const { items, loading, total, count, setQuantity } = useCart();

  if (loading) {
    return (
      <div className="space-y-3 p-3">
        {Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="fade-up flex min-h-[75vh] flex-col items-center justify-center px-8 text-center">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-tg-section text-6xl">🛒</div>
        <h2 className="mt-5 text-xl font-semibold">Savatingiz bo'sh</h2>
        <p className="mt-2 text-tg-hint">Yoqqan tovarlarni savatga qo'shing — ular shu yerda paydo bo'ladi</p>
        <button
          onClick={() => { haptic.medium(); navigate('/'); }}
          className="mt-6 h-12 rounded-xl bg-tg-btn px-8 font-semibold text-tg-btn-text active:scale-95 transition"
        >Xarid qilishni boshlash</button>
      </div>
    );
  }

  return (
    <div className="p-3">
      <h1 className="mb-3 px-1 text-xl font-bold">Savat <span className="text-tg-hint font-normal">· {count} ta</span></h1>
      <div className="space-y-2">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="fade-up flex gap-3 rounded-2xl bg-tg-section p-2.5">
            <Link to={`/product/${product.id}`} className="shrink-0">
              <Img src={product.images[0]} alt={product.name} className="h-20 w-20 rounded-xl" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start gap-2">
                <Link to={`/product/${product.id}`} className="line-clamp-2 flex-1 text-sm">{product.name}</Link>
                <button
                  onClick={() => { haptic.medium(); setQuantity(product, 0); }}
                  className="-mr-1 -mt-1 p-1 text-tg-hint active:text-tg-destructive"
                  aria-label="O'chirish"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              </div>
              <div className="mt-auto flex items-end justify-between gap-2 pt-1">
                <div>
                  <div className="font-semibold">{formatPrice(product.price * quantity)}</div>
                  {quantity > 1 && <div className="text-xs text-tg-hint">{formatPrice(product.price)} / dona</div>}
                </div>
                <div className="w-28"><QtyControl size="sm" value={quantity} onChange={(q) => setQuantity(product, q)} /></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-20 mt-4 rounded-2xl bg-tg-section p-4 shadow-lg">
        <div className="flex justify-between text-sm text-tg-hint">
          <span>Tovarlar ({count} ta)</span><span>{formatPrice(total)}</span>
        </div>
        <div className="mt-2 flex justify-between text-lg font-bold">
          <span>Jami</span><span>{formatPrice(total)}</span>
        </div>
      </div>
    </div>
  );
}
