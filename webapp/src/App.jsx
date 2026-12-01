import { Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import BottomNav from './components/BottomNav.jsx';

export default function App() {
  const { pathname } = useLocation();
  const showNav = !pathname.startsWith('/product/');
  return (
    <div className={`min-h-screen ${showNav ? 'pb-20' : 'pb-6'}`}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
      {showNav && <BottomNav />}
    </div>
  );
}
