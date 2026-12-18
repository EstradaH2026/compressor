import { useState } from 'react';
import { useSistema } from '../context/SistemaContext';
import { UserPlus, History, Phone, MapPin, FileText, Trash2, RotateCcw, Building2 } from 'lucide-react';

const FORM_CLIENTE = {
  nombre: '',
  tallerOEmpresa: '',
  telefonoE: '',
  telefonoW: '',
  correo: '',
  rfc: '',
  direccion: '',
  clienteReferido: '',
};

const DIAS_LIMITE_INACTIVIDAD = 30;

function obtenerComprasDelCliente(cliente, ventas) {
  const nombreNorm = cliente.nombre?.trim().toLowerCase();
  return ventas.filter(
    (v) =>
      v.clienteId === cliente.id ||
      (!v.clienteId && Boolean(nombreNorm) && v.clienteNombre?.trim().toLowerCase() === nombreNorm)
  );
}

function obtenerEstadoCliente(cliente, comprasCliente) {
  let ultimaCompraStr = null;

  if (comprasCliente.length > 0) {
    ultimaCompraStr = comprasCliente.reduce((masReciente, venta) => {
      if (!venta.fecha) return masReciente;
      return !masReciente || venta.fecha > masReciente ? venta.fecha : masReciente;
    }, null);
  }

  const hayCompraPosteriorAManual =
    Boolean(cliente.estadoManual) &&
    Boolean(ultimaCompraStr) &&
    (!cliente.estadoManualFecha || ultimaCompraStr >= cliente.estadoManualFecha);

  if (cliente.estadoManual && !hayCompraPosteriorAManual) {
    const esActivoManual = cliente.estadoManual === 'activo';
    return {
      activo: esActivoManual,
      etiqueta: esActivoManual ? 'Activo' : 'Inactivo',
      detalle: 'Manual (clic para cambiar)',
      esManual: true,
    };
  }

  const ultimaFechaStr = ultimaCompraStr || cliente.fechaRegistro || null;

  if (!ultimaFechaStr) {
    return {
      activo: false,
      etiqueta: 'Inactivo',
      detalle: 'Sin compras',
      esManual: false,
    };
  }

  const ultimaFecha = new Date(`${ultimaFechaStr}T00:00:00`);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const diasSinActividad = Math.floor((hoy - ultimaFecha) / (1000 * 60 * 60 * 24));

  if (diasSinActividad <= DIAS_LIMITE_INACTIVIDAD) {
    return {
      activo: true,
      etiqueta: 'Activo',
      detalle: comprasCliente.length > 0 ? `Última compra hace ${diasSinActividad}d` : 'Recién registrado',
      esManual: false,
    };
  }

  return {
    activo: false,
    etiqueta: 'Inactivo',
    detalle: `Hace ${diasSinActividad} días`,
    esManual: false,
  };
}

export default function Clientes() {
  const { clientes, agregarCliente, cambiarEstadoCliente, eliminarCliente, ventas } = useSistema();
  const [form, setForm] = useState(FORM_CLIENTE);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;
    agregarCliente(form);
    setForm(FORM_CLIENTE);
  };

  const handleEliminar = (cliente) => {
    if (window.confirm(`¿Eliminar a "${cliente.nombre}" del directorio?`)) {
      eliminarCliente(cliente.id);
      if (clienteSeleccionado?.id === cliente.id) {
        setClienteSeleccionado(null);
      }
    }
  };

  const ventasDelCliente = clienteSeleccionado
    ? obtenerComprasDelCliente(clienteSeleccionado, ventas)
    : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Directorio de Clientes</h1>
          <p className="page-subtitle">Registro de clientes, datos fiscales, referidos e historial de compras</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '14px', fontSize: '1rem' }}>Registrar nuevo cliente</h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <input name="nombre" placeholder="Nombre completo *" value={form.nombre} onChange={handleChange} required />
          <input name="tallerOEmpresa" placeholder="Taller o empresa (opcional)" value={form.tallerOEmpresa} onChange={handleChange} />
          <input name="telefonoE" placeholder="Teléfono de la empresa" value={form.telefonoE} onChange={handleChange} />
          <input name="telefonoW" placeholder="Teléfono WhatsApp" value={form.telefonoW} onChange={handleChange} />
          <input name="correo" placeholder="Correo Electrónico" value={form.correo} onChange={handleChange} />
          <input name="rfc" placeholder="RFC (opcional)" value={form.rfc} onChange={handleChange} />
          <input name="direccion" placeholder="Dirección" value={form.direccion} onChange={handleChange} />
          <input
            name="clienteReferido"
            placeholder="Empresa o cliente referido (opcional)"
            value={form.clienteReferido}
            onChange={handleChange}
          />
          <button type="submit">
            <UserPlus size={18} />
            Agregar cliente
          </button>
        </form>
      </div>

      <div className={clienteSeleccionado ? 'split-grid' : undefined}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Cliente / Taller</th>
                <th>Estado</th>
                <th>Teléfono Empresa</th>
                <th>WhatsApp</th>
                <th>Correo</th>
                <th>RFC</th>
                <th>Compras</th>
                <th>Total Comprado</th>
                <th>Dirección</th>
                <th>Empresa / Cliente Referido</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '28px' }}>
                    Aún no hay clientes registrados. Agrega el primero arriba.
                  </td>
                </tr>
              ) : (
                clientes.map((c) => {
                  const comprasCliente = obtenerComprasDelCliente(c, ventas);
                  const totalGastado = comprasCliente.reduce((acc, v) => acc + v.total, 0);
                  const estado = obtenerEstadoCliente(c, comprasCliente);

                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.nombre}</strong>
                        {c.tallerOEmpresa && (
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{c.tallerOEmpresa}</div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() =>
                              cambiarEstadoCliente(c.id, estado.activo ? 'inactivo' : 'activo')
                            }
                            title="Clic para cambiar entre Activo e Inactivo"
                            style={{
                              display: 'inline-block',
                              padding: '3px 10px',
                              borderRadius: '999px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              border: '1px solid transparent',
                              cursor: 'pointer',
                              backgroundColor: estado.activo ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: estado.activo ? 'var(--success, #22c55e)' : 'var(--danger, #ef4444)',
                            }}
                          >
                            {estado.etiqueta}
                          </button>

                          {estado.esManual && (
                            <button
                              type="button"
                              className="btn-secondary btn-icon"
                              onClick={() => cambiarEstadoCliente(c.id, null)}
                              title="Volver a estado automático por actividad"
                              style={{ padding: '3px 6px', fontSize: '0.72rem' }}
                            >
                              <RotateCcw size={12} />
                            </button>
                          )}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                          {estado.detalle}
                        </div>
                      </td>
                      <td>{c.telefonoE || '—'}</td>
                      <td>{c.telefonoW || '—'}</td>
                      <td>{c.correo || '—'}</td>
                      <td>{c.rfc || 'XAXX010101000'}</td>
                      <td>{comprasCliente.length}</td>
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>
                        ${totalGastado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                      <td>{c.direccion || '—'}</td>
                      <td>{c.clienteReferido || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn-secondary btn-icon"
                            onClick={() => setClienteSeleccionado(c)}
                            title="Ver historial"
                          >
                            <History size={15} /> Ver
                          </button>
                          <button
                            type="button"
                            className="btn-secondary btn-icon"
                            onClick={() => handleEliminar(c)}
                            title="Eliminar cliente"
                            style={{ color: 'var(--danger, #ef4444)' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {clienteSeleccionado && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3>Historial: {clienteSeleccionado.nombre}</h3>
              <button type="button" className="btn-secondary btn-icon" onClick={() => setClienteSeleccionado(null)}>
                Cerrar
              </button>
            </div>
            <p className="page-subtitle" style={{ marginBottom: '8px' }}>
              <Phone size={13} /> {clienteSeleccionado.telefonoE || 'Sin tel. empresa'} ·{' '}
              <Phone size={13} /> {clienteSeleccionado.telefonoW || 'Sin WhatsApp'} ·{' '}
              <MapPin size={13} /> {clienteSeleccionado.direccion || 'Sin dirección'}
            </p>
            {clienteSeleccionado.clienteReferido && (
              <p className="page-subtitle" style={{ marginBottom: '16px', color: 'var(--accent)' }}>
                <Building2 size={13} /> Empresa / cliente referido: <strong>{clienteSeleccionado.clienteReferido}</strong>
              </p>
            )}

            {ventasDelCliente.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>Este cliente todavía no tiene compras registradas.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {ventasDelCliente.map((v) => (
                  <div key={v.id} style={{ padding: '12px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                      <span><FileText size={14} /> Folio #{v.folio}</span>
                      <span style={{ color: 'var(--success)' }}>${v.total.toFixed(2)}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Fecha: {v.fecha} · {v.items.length} producto(s)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}