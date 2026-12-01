import { haptic } from '../tg.js';

export default function QtyControl({ value, onChange, size = 'md' }) {
  const btn = size === 'sm' ? 'h-8 w-8 text-lg' : 'h-9 w-10 text-xl';
  return (
    <div className="flex items-center justify-between rounded-xl bg-tg-btn/10 text-tg-btn">
      <button
        className={`${btn} flex items-center justify-center rounded-xl font-semibold active:scale-90 transition`}
        onClick={(e) => { e.stopPropagation(); haptic.light(); onChange(value - 1); }}
        aria-label="Kamaytirish"
      >−</button>
      <span key={value} className="pop min-w-6 text-center font-semibold text-tg-text">{value}</span>
      <button
        className={`${btn} flex items-center justify-center rounded-xl font-semibold active:scale-90 transition disabled:opacity-40`}
        onClick={(e) => { e.stopPropagation(); haptic.light(); onChange(value + 1); }}
        disabled={value >= 999}
        aria-label="Ko'paytirish"
      >+</button>
    </div>
  );
}
