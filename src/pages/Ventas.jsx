import { useState } from 'react';
import { useSistema } from '../context/SistemaContext';
import { generarCuentaPDF } from '../utils/generarCuentaPDF';
import { ShoppingCart, Plus, Trash2, FileDown, CheckCircle } from 'lucide-react';

const TASA_IVA_MEXICO = 0.16;

export default function Ventas() {
  const { productos, clientes, registrarVenta, ventas, limpiarHistorialVentas } = useSistema();
  const [clienteId, setClienteId] = useState('');
  const [productoId, setProductoId] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);
  const [mensaje, setMensaje] = useState('');

  const clienteActual = clientes.find((c) => c.id === Number(clienteId)) || null;
  const productoActual = productos.find((p) => p.id === Number(productoId)) || null;

  const agregarAlCarrito = (e) => {
    e.preventDefault();
    if (!productoActual) return;

    const cantNum = Number(cantidad);
    if (cantNum <= 0) return;

    const enCarrito = carrito.find((item) => item.id === productoActual.id);
    const cantidadTotalSolicitada = (enCarrito ? enCarrito.cantidad : 0) + cantNum;

    if (cantidadTotalSolicitada > productoActual.stock) {
      alert(`Solo hay ${productoActual.stock} unidades disponibles de "${productoActual.nombre}".`);
      return;
    }

    if (enCarrito) {
      setCarrito((prev) =>
        prev.map((item) =>
          item.id === productoActual.id
            ? { ...item, cantidad: item.cantidad + cantNum }
            : item
        )
      );
    } else {
      setCarrito((prev) => [
        ...prev,
        {
          id: productoActual.id,
          codigo: productoActual.codigo,
          nombre: productoActual.nombre,
          precioCompra: productoActual.precioCompra,
          precioVenta: productoActual.precioVenta,
          cantidad: cantNum,
        },
      ]);
    }

    setProductoId('');
    setCantidad(1);
    setMensaje('');
  };

  const quitarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const subtotalCarrito = carrito.reduce(
    (acc, item) => acc + item.precioVenta * item.cantidad,
    0
  );
  const ivaEstimadoFactura = subtotalCarrito * TASA_IVA_MEXICO;
  const totalEstimadoFactura = subtotalCarrito + ivaEstimadoFactura;

  const confirmarVentaYGenerarPDF = (tipoDocumento) => {
    if (!clienteActual) {
      alert('Selecciona primero un cliente para armar su cuenta.');
      return;
    }
    if (carrito.length === 0) {
      alert('Agrega al menos un producto al carrito.');
      return;
    }

    const tipoNormalizado = tipoDocumento === 'factura' ? 'factura' : 'remision';

    const ventaCreada = registrarVenta({
      cliente: clienteActual,
      items: carrito,
      tipoDocumento: tipoNormalizado,
    });

    if (ventaCreada) {
      const ventaConTipo = {
        ...ventaCreada,
        tipoDocumento: ventaCreada.tipoDocumento || tipoNormalizado,
      };
      generarCuentaPDF(ventaConTipo, ventaConTipo.tipoDocumento);
      setCarrito([]);
      const etiqueta = ventaConTipo.tipoDocumento === 'factura' ? 'Factura' : 'Remisión';
      setMensaje(
        `${etiqueta} #${ventaConTipo.folio} registrada (Total: $${Number(ventaConTipo.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}), stock actualizado y PDF descargado.`
      );
    }
  };

  const handleLimpiarHistorial = () => {
    if (ventas.length === 0) return;

    const primeraConfirmacion = window.confirm(
      `¿Borrar todo el historial de ventas (${ventas.length} registro(s))? Esto no devolverá piezas al inventario.`
    );
    if (!primeraConfirmacion) return;

    const segundaConfirmacion = window.confirm(
      'Esta acción eliminará permanentemente las notas de venta guardadas. ¿Deseas continuar?'
    );
    if (!segundaConfirmacion) return;

    limpiarHistorialVentas();
    setMensaje('Historial de ventas eliminado correctamente.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ventas y Cuenta por Cliente</h1>
          <p className="page-subtitle">Arma la cuenta del cliente, descuenta stock y genera su PDF</p>
        </div>
      </div>

      {mensaje && (
        <div
          className="card"
          style={{
            marginBottom: '20px',
            borderColor: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: 'var(--success)',
          }}
        >
          <CheckCircle size={20} />
          <span>{mensaje}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '20px', marginBottom: '28px' }}>
        {/* Selección de cliente y productos */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3>1. Cliente y Autopartes</h3>

          <div>
            <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
              Selecciona el cliente
            </label>
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
              <option value="">-- Elige un cliente --</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.tallerOEmpresa ? `(${c.tallerOEmpresa})` : ''}
                </option>
              ))}
            </select>
            {clientes.length === 0 && (
              <p className="page-subtitle" style={{ marginTop: '6px' }}>
                Tip: registra al menos un cliente en la pestaña Clientes.
              </p>
            )}
          </div>

          <form onSubmit={agregarAlCarrito} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
                Autoparte del inventario
              </label>
              <select value={productoId} onChange={(e) => setProductoId(e.target.value)} required>
                <option value="">-- Elige una refacción --</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    [{p.codigo}] {p.nombre} — ${p.precioVenta} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label className="kpi-label" style={{ display: 'block', marginBottom: '6px' }}>
                  Cantidad
                </label>
                <input
                  type="number"
                  min="1"
                  max={productoActual ? productoActual.stock : 999}
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  required
                />
              </div>
              <button type="submit">
                <Plus size={18} />
                Añadir al carrito
              </button>
            </div>
          </form>
        </div>

        {/* Carrito de la cuenta */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <ShoppingCart size={20} color="var(--accent)" />
              <h3>2. Cuenta de {clienteActual ? clienteActual.nombre : 'Cliente'}</h3>
            </div>

            {carrito.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', padding: '24px 0' }}>
                El carrito está vacío. Añade autopartes desde el panel izquierdo.
              </p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Pieza</th>
                      <th>Cant.</th>
                      <th>P. Unit.</th>
                      <th>Subtotal</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {carrito.map((item) => (
                      <tr key={item.id}>
                        <td>{item.nombre}</td>
                        <td>{item.cantidad}</td>
                        <td>${item.precioVenta.toFixed(2)}</td>
                        <td>${(item.cantidad * item.precioVenta).toFixed(2)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn-secondary btn-icon"
                            onClick={() => quitarDelCarrito(item.id)}
                            title="Quitar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span className="kpi-label">Subtotal (sin IVA / Remisión)</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>
                ${subtotalCarrito.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span>Factura (+16% IVA): ${ivaEstimadoFactura.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
              <span>Total factura: ${totalEstimadoFactura.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => confirmarVentaYGenerarPDF('remision')}
                style={{ flex: 1 }}
              >
                <FileDown size={18} />
                Remisión
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => confirmarVentaYGenerarPDF('factura')}
                style={{ flex: 1 }}
              >
                <FileDown size={18} />
                Factura
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Últimas ventas registradas */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
          gap: '12px',
        }}
      >
        <h3 style={{ margin: 0 }}>Notas de venta recientes (reimpresión de PDF)</h3>
        {ventas.length > 0 && (
          <button
            type="button"
            className="btn-secondary btn-icon"
            onClick={handleLimpiarHistorial}
            style={{ color: 'var(--danger, #ef4444)' }}
          >
            <Trash2 size={15} />
            Borrar historial
          </button>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Folio</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Piezas</th>
              <th>Total</th>
              <th>PDF</th>
            </tr>
          </thead>
          <tbody>
            {ventas.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  Aún no hay ventas registradas.
                </td>
              </tr>
            ) : (
              ventas.map((v) => {
                const esFactura = v.tipoDocumento === 'factura' || Number(v.iva) > 0;
                const tipo = esFactura ? 'factura' : 'remision';

                return (
                  <tr key={v.id}>
                    <td><strong>#{v.folio}</strong></td>
                    <td>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          backgroundColor: esFactura
                            ? 'rgba(59, 130, 246, 0.15)'
                            : 'rgba(148, 163, 184, 0.15)',
                          color: esFactura ? '#60a5fa' : 'var(--text-muted)',
                        }}
                      >
                        {esFactura ? 'Factura' : 'Remisión'}
                      </span>
                    </td>
                    <td>{v.fecha}</td>
                    <td>{v.clienteNombre}</td>
                    <td>{v.items.reduce((acc, i) => acc + i.cantidad, 0)}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>
                      ${Number(v.total).toFixed(2)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary btn-icon"
                        onClick={() => generarCuentaPDF(v, tipo)}
                      >
                        <FileDown size={15} /> PDF
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}