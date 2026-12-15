import { useState } from 'react';
import { useSistema } from '../context/SistemaContext';
import { PackagePlus, AlertTriangle, Plus, Minus, Search, Trash2 } from 'lucide-react';

const FORM_INICIAL = {
  codigo: '',
  nombre: '',
  categoria: 'Frenos',
  precioCompra: '',
  precioVenta: '',
  stock: '',
  stockMinimo: '3',
};

export default function Inventario() {
  const { productos, agregarProducto, ajustarStock, eliminarProducto } = useSistema();
  const [form, setForm] = useState(FORM_INICIAL);
  const [busqueda, setBusqueda] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.codigo.trim() || !form.nombre.trim()) return;
    if (Number(form.precioVenta) < Number(form.precioCompra)) {
      if (!window.confirm('El precio de venta es menor al de compra. ¿Guardar así?')) return;
    }
    agregarProducto(form);
    setForm(FORM_INICIAL);
  };

  const filtrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.categoria.toLowerCase().includes(busqueda.toLowerCase())
  );

  const bajoStockCount = productos.filter((p) => Number(p.stock) <= Number(p.stockMinimo)).length;
  const valorInventarioCosto = productos.reduce(
    (acc, p) => acc + Number(p.precioCompra) * Number(p.stock),
    0
  );
  const valorInventarioVenta = productos.reduce(
    (acc, p) => acc + Number(p.precioVenta) * Number(p.stock),
    0
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventario y Control de Stock</h1>
          <p className="page-subtitle">Alta de refacciones, márgenes unitarios y existencias en almacén</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Total de Refacciones</div>
          <div className="kpi-value">{productos.length}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Alertas Stock Bajo</div>
          <div className="kpi-value" style={{ color: bajoStockCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
            {bajoStockCount}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Valor en Almacén (Costo)</div>
          <div className="kpi-value">
            ${valorInventarioCosto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Valor en Almacén (Venta)</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>
            ${valorInventarioVenta.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '14px', fontSize: '1rem' }}>Registrar nueva autoparte</h3>
        <form onSubmit={handleSubmit} className="form-grid" style={{ alignItems: 'end' }}>
          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Código
            </label>
            <input name="codigo" placeholder="Ej. BAL-002" value={form.codigo} onChange={handleChange} required />
          </div>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Nombre de la autoparte
            </label>
            <input name="nombre" placeholder="Ej. Balatas delanteras" value={form.nombre} onChange={handleChange} required />
          </div>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Categoría
            </label>
            <select name="categoria" value={form.categoria} onChange={handleChange}>
              <option value="Frenos">Frenos</option>
              <option value="Motor">Motor</option>
              <option value="Suspensión">Suspensión</option>
              <option value="Encendido">Encendido</option>
              <option value="Eléctrico">Eléctrico</option>
              <option value="Carrocería">Carrocería</option>
            </select>
          </div>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Precio compra ($)
            </label>
            <input type="number" step="0.01" min="0" name="precioCompra" placeholder="0.00" value={form.precioCompra} onChange={handleChange} required />
          </div>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Precio venta ($)
            </label>
            <input type="number" step="0.01" min="0" name="precioVenta" placeholder="0.00" value={form.precioVenta} onChange={handleChange} required />
          </div>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Stock inicial
            </label>
            <input type="number" min="0" name="stock" placeholder="0" value={form.stock} onChange={handleChange} required />
          </div>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Stock mínimo (alerta)
            </label>
            <input type="number" min="0" name="stockMinimo" placeholder="3" value={form.stockMinimo} onChange={handleChange} />
          </div>

          <button type="submit" style={{ height: '40px' }}>
            <PackagePlus size={18} />
            Guardar pieza
          </button>
        </form>
      </div>

      <div style={{ position: 'relative', maxWidth: '380px', marginBottom: '16px' }}>
        <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: 'var(--text-muted)' }} />
        <input
          placeholder="Buscar por código, nombre o categoría..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ paddingLeft: '38px' }}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Autoparte</th>
              <th>Categoría</th>
              <th>Compra</th>
              <th>Venta</th>
              <th>Margen</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((prod) => {
              const precioCompra = Number(prod.precioCompra);
              const precioVenta = Number(prod.precioVenta);
              const stock = Number(prod.stock);
              const margen = precioVenta - precioCompra;
              const esBajo = stock <= Number(prod.stockMinimo);
              return (
                <tr key={prod.id}>
                  <td><strong>{prod.codigo}</strong></td>
                  <td>{prod.nombre}</td>
                  <td>{prod.categoria}</td>
                  <td>${precioCompra.toFixed(2)}</td>
                  <td>${precioVenta.toFixed(2)}</td>
                  <td style={{ color: 'var(--success)' }}>+${margen.toFixed(2)}</td>
                  <td><strong>{stock}</strong></td>
                  <td>
                    {stock === 0 ? (
                      <span className="badge badge-danger">Sin stock</span>
                    ) : esBajo ? (
                      <span className="badge badge-warning"><AlertTriangle size={13} /> Stock bajo</span>
                    ) : (
                      <span className="badge badge-success">Disponible</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="btn-secondary btn-icon"
                        onClick={() => ajustarStock(prod.id, -1)}
                        title="Restar 1"
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-icon"
                        onClick={() => ajustarStock(prod.id, 1)}
                        title="Sumar 1"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-icon"
                        onClick={() => {
                          if (window.confirm(`¿Borrar "${prod.nombre}" del inventario?`)) {
                            eliminarProducto(prod.id);
                          }
                        }}
                        title="Eliminar producto"
                      >
                        <Trash2 size={14} color="var(--danger)" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}