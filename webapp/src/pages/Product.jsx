import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../cart.jsx';
import Img from '../components/Img.jsx';
import QtyControl from '../components/QtyControl.jsx';
import { formatPrice, haptic, tg } from '../tg.js';

function Slider({ images, alt }) {
  const [idx, setIdx] = useState(0);
  const ref = useRef(null);
  const onScroll = () => {
    const el = ref.current;
    setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };
  return (
    <div className="relative">
      <div ref={ref} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {images.map((src, i) => (
          <Img key={src} src={src} alt={`${alt} ${i + 1}`} className="aspect-square w-full shrink-0 snap-center" />
        ))}
      </div>
      {images.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full bg-white shadow transition-all ${i === idx ? 'w-5' : 'w-1.5 opacity-60'}`} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { qtyOf, setQuantity } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const qty = product ? qtyOf(product.id) : 0;

  useEffect(() => {
    window.scrollTo(0, 0);
    api.product(id).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  // Telegram BackButton
  useEffect(() => {
    if (!tg) return;
    const back = () => { haptic.light(); navigate(-1); };
    tg.BackButton.show();
    tg.BackButton.onClick(back);
    return () => { tg.BackButton.offClick(back); tg.BackButton.hide(); };
  }, [navigate]);

  // Telegram MainButton
  const inTg = !!tg?.initData;
  const onMain = () => {
    if (!product?.in_stock) return;
    if (qty > 0) { haptic.light(); navigate('/cart'); }
    else { haptic.success(); setQuantity(product, 1); }
  };
  const mainText = !product ? '' : !product.in_stock ? 'Omborda yo\'q'
    : qty > 0 ? `Savatga o'tish (${qty} ta)` : `Savatga qo'shish — ${formatPrice(product.price)}`;

  const onMainRef = useRef(onMain);
  onMainRef.current = onMain;
  useEffect(() => {
    if (!tg || !product) return;
    const handler = () => onMainRef.current();
    tg.MainButton.onClick(handler);
    return () => { tg.MainButton.offClick(handler); tg.MainButton.hide(); };
  }, [product]);
  useEffect(() => {
    if (!tg || !product) return;
    tg.MainButton.setParams({
      text: mainText,
      is_visible: true,
      is_active: product.in_stock,
      color: product.in_stock ? tg.themeParams.button_color : tg.themeParams.hint_color,
    });
  }, [mainText, product]);

  if (error) return <div className="p-10 text-center text-tg-hint">⚠️ {error}</div>;

  if (!product) {
    return (
      <div>
        <div className="skeleton aspect-square w-full" />
        <div className="space-y-3 p-4">
          <div className="skeleton h-7 w-1/2 rounded" />
          <div className="skeleton h-5 w-3/4 rounded" />
          <div className="skeleton h-20 w-full rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="fade-up">
      {!tg?.initData && (
        <button onClick={() => navigate(-1)} className="fixed left-3 top-3 z-10 rounded-full bg-black/50 px-3 py-1.5 text-white">← Orqaga</button>
      )}
      <div className="bg-tg-section">
        <Slider images={product.images} alt={product.name} />
      </div>
      <div className="mt-2 space-y-3 rounded-t-2xl bg-tg-section p-4">
        <div className="text-2xl font-bold">{formatPrice(product.price)}</div>
        <h1 className="text-lg font-medium leading-snug">{product.name}</h1>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-tg-bg2 px-3 py-1">{product.category_icon} {product.category_name}</span>
          <span className={`rounded-full px-3 py-1 ${product.in_stock ? 'bg-green-500/15 text-green-600' : 'bg-tg-destructive/15 text-tg-destructive'}`}>
            {product.in_stock ? '✓ Omborda bor' : '✕ Omborda yo\'q'}
          </span>
        </div>
        {qty > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-tg-bg2 p-3">
            <span className="text-sm text-tg-hint">Savatda</span>
            <div className="w-36"><QtyControl value={qty} onChange={(q) => setQuantity(product, q)} /></div>
          </div>
        )}
        <div>
          <div className="mb-1 font-semibold">Tavsif</div>
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-tg-text/80">{product.description}</p>
        </div>
      </div>
      {!inTg && (
        <div className="p-4">
          <button
            onClick={onMain}
            disabled={!product.in_stock}
            className="h-12 w-full rounded-xl bg-tg-btn font-semibold text-tg-btn-text disabled:opacity-40"
          >{mainText}</button>
        </div>
      )}
    </div>
  );
}
