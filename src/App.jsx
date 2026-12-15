import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { SistemaProvider } from './context/SistemaContext';
import Inventario from './pages/Inventario';
import Clientes from './pages/Clientes';
import Ventas from './pages/Ventas';
import Contabilidad from './pages/Contabilidad';
import { Package, Users, ShoppingCart, Calculator } from 'lucide-react';

export default function App() {
  return (
    <SistemaProvider>
      <BrowserRouter>
        <div className="app-layout">
          <aside className="sidebar">
            <div className="sidebar-brand">
              <div className="logo-box">
                <img
                  src="/icono-igt.jpeg" // Pon el archivo en public/
                  alt="IGT MOTORS COMPRESSOR"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div className="brand-title">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span>COMPRESSOR</span>
                  <span className="brand-tag">ERP</span>
                </div>
                <span className="brand-subtitle">IGT MOTORS</span>
              </div>
            </div>

            <NavLink to="/" className="nav-link">
              <Package size={18} /> Inventario y Stock
            </NavLink>
            <NavLink to="/clientes" className="nav-link">
              <Users size={18} /> Clientes
            </NavLink>
            <NavLink to="/ventas" className="nav-link">
              <ShoppingCart size={18} /> Ventas y PDF
            </NavLink>
            <NavLink to="/contabilidad" className="nav-link">
              <Calculator size={18} /> Contabilidad
            </NavLink>
          </aside>

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Inventario />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/ventas" element={<Ventas />} />
              <Route path="/contabilidad" element={<Contabilidad />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </SistemaProvider>
  );
}