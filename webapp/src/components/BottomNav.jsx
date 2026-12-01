import { NavLink } from 'react-router-dom';
import { useCart } from '../cart.jsx';
import { haptic } from '../tg.js';

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </svg>
);
const CartIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
    <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6" />
  </svg>
);

export default function BottomNav() {
  const { count } = useCart();
  const cls = ({ isActive }) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs transition ${isActive ? 'text-tg-btn' : 'text-tg-hint'}`;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-tg-hint/15 bg-tg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <NavLink to="/" end className={cls} onClick={haptic.select}>
        <HomeIcon />Bosh sahifa
      </NavLink>
      <NavLink to="/cart" className={cls} onClick={haptic.select}>
        <span className="relative">
          <CartIcon />
          {count > 0 && (
            <span key={count} className="pop absolute -right-2.5 -top-1.5 min-w-5 rounded-full bg-tg-destructive px-1 text-center text-[11px] font-bold leading-5 text-white">
              {count > 99 ? '99+' : count}
            </span>
          )}
        </span>
        Savat
      </NavLink>
    </nav>
  );
}
