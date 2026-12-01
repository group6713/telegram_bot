import { useNavigate } from 'react-router-dom';
import Img from './Img.jsx';
import QtyControl from './QtyControl.jsx';
import { useCart } from '../cart.jsx';
import { formatPrice, haptic } from '../tg.js';

export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
  const { qtyOf, setQuantity } = useCart();
  const qty = qtyOf(product.id);

  return (
    <div
      className="fade-up flex flex-col overflow-hidden rounded-2xl bg-tg-section active:scale-[0.98] transition"
      style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
      onClick={() => { haptic.select(); navigate(`/product/${product.id}`); }}
    >
      <div className="relative">
        <Img src={product.images[0]} alt={product.name} className="aspect-square w-full" />
        {!product.in_stock && (
          <span className="absolute left-2 top-2 rounded-lg bg-black/60 px-2 py-0.5 text-xs text-white">Tugagan</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <div className="font-semibold">{formatPrice(product.price)}</div>
        <div className="line-clamp-2 flex-1 text-sm text-tg-text/80">{product.name}</div>
        <div className="mt-1.5">
          {qty > 0 ? (
            <QtyControl size="sm" value={qty} onChange={(q) => setQuantity(product, q)} />
          ) : (
            <button
              disabled={!product.in_stock}
              onClick={(e) => { e.stopPropagation(); haptic.medium(); setQuantity(product, 1); }}
              className="h-8 w-full rounded-xl bg-tg-btn text-sm font-medium text-tg-btn-text active:scale-95 transition disabled:opacity-40"
            >
              {product.in_stock ? 'Savatga' : 'Mavjud emas'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-tg-section">
      <div className="skeleton aspect-square w-full" />
      <div className="space-y-2 p-2.5">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-8 w-full rounded-xl" />
      </div>
    </div>
  );
}
