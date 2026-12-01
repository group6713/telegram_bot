import { useEffect, useState } from 'react';
import { api } from '../api.js';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard.jsx';
import { haptic } from '../tg.js';

// Sahifalar orasida holatni saqlab qolish uchun
const state = { category: null, search: '', scrollY: 0 };

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [category, setCategory] = useState(state.category);
  const [search, setSearch] = useState(state.search);
  const [error, setError] = useState(null);

  useEffect(() => { api.categories().then(setCategories).catch(() => {}); }, []);

  useEffect(() => {
    state.category = category;
    state.search = search;
    let cancelled = false;
    setProducts(null);
    setError(null);
    const t = setTimeout(() => {
      api.products({ category, search: search.trim() })
        .then((p) => !cancelled && setProducts(p))
        .catch((e) => !cancelled && setError(e.message));
    }, search ? 300 : 0);
    return () => { cancelled = true; clearTimeout(t); };
  }, [category, search]);

  useEffect(() => {
    if (products && state.scrollY) { window.scrollTo(0, state.scrollY); state.scrollY = 0; }
    const save = () => { state.scrollY = window.scrollY; };
    return save;
  }, [products]);

  const chips = [{ id: null, name: 'Hammasi', icon: '✨' }, ...categories];

  return (
    <div>
      <div className="sticky top-0 z-10 space-y-3 bg-tg-bg2/95 px-3 pb-3 pt-3 backdrop-blur">
        <div className="relative">
          <svg className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-tg-hint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tovar qidirish..."
            className="h-11 w-full rounded-xl bg-tg-section pl-10 pr-10 text-[15px] text-tg-text outline-none placeholder:text-tg-hint focus:ring-2 focus:ring-tg-btn/40"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 px-2 text-lg text-tg-hint">×</button>
          )}
        </div>
        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
          {chips.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id ?? 'all'}
                onClick={() => { haptic.select(); setCategory(c.id); }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition active:scale-95 ${
                  active ? 'bg-tg-btn text-tg-btn-text' : 'bg-tg-section text-tg-text'
                }`}
              >
                <span className="mr-1">{c.icon}</span>{c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-3">
        {error ? (
          <div className="py-16 text-center text-tg-hint">⚠️ {error}</div>
        ) : products === null ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="fade-up py-16 text-center">
            <div className="text-5xl">🔍</div>
            <div className="mt-3 font-medium">Hech narsa topilmadi</div>
            <div className="mt-1 text-sm text-tg-hint">Boshqa so'z yoki kategoriya bilan urinib ko'ring</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
}
