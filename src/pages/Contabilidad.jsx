import { useState } from 'react';
import { useSistema } from '../context/SistemaContext';
import { coincideConPeriodo, etiquetaPeriodo } from '../utils/periodosContables';
import { Receipt, TrendingUp, Wallet, Calendar, Trash2 } from 'lucide-react';

const FORM_GASTO = {
  concepto: '',
  categoria: 'Operación',
  monto: '',
  fecha: new Date().toISOString().split('T')[0],
};

export default function Contabilidad() {
  const { ventas, gastos, agregarGasto, eliminarGasto } = useSistema();

  const anioActual = new Date().getFullYear();
  const [anio, setAnio] = useState(String(anioActual));
  const [tipoPeriodo, setTipoPeriodo] = useState('mes'); // 'todos' | 'mes' | 'bimestre' | 'semestre'
  const [valorPeriodo, setValorPeriodo] = useState(String(new Date().getMonth() + 1));

  const [formGasto, setFormGasto] = useState(FORM_GASTO);

  const handleTipoChange = (nuevoTipo) => {
    setTipoPeriodo(nuevoTipo);
    if (nuevoTipo === 'mes') setValorPeriodo('1');
    if (nuevoTipo === 'bimestre') setValorPeriodo('1');
    if (nuevoTipo === 'semestre') setValorPeriodo('1');
  };

  const handleGastoChange = (e) => {
    const { name, value } = e.target;
    setFormGasto((prev) => ({ ...prev, [name]: value }));
  };

  const handleGastoSubmit = (e) => {
    e.preventDefault();
    if (!formGasto.concepto.trim() || Number(formGasto.monto) <= 0) return;
    agregarGasto(formGasto);
    setFormGasto({
      ...FORM_GASTO,
      fecha: formGasto.fecha,
    });
  };

  const filtroConfig = { anio, tipoPeriodo, valorPeriodo };

  const ventasFiltradas = ventas.filter((v) => coincideConPeriodo(v.fecha, filtroConfig));
  const gastosFiltrados = gastos.filter((g) => coincideConPeriodo(g.fecha, filtroConfig));

  const totalVentas = ventasFiltradas.reduce((acc, v) => acc + Number(v.total || 0), 0);
  const gananciaBruta = ventasFiltradas.reduce(
    (acc, v) => acc + Number(v.gananciaBruta ?? (v.total - (v.costoTotal || 0))),
    0
  );
  const totalGastos = gastosFiltrados.reduce((acc, g) => acc + Number(g.monto || 0), 0);
  const gananciaNeta = gananciaBruta - totalGastos;

  // Años disponibles basados en ventas, gastos y el año actual
  const aniosSet = new Set([
    String(anioActual),
    ...ventas.map((v) => v.fecha?.split('-')[0]).filter(Boolean),
    ...gastos.map((g) => g.fecha?.split('-')[0]).filter(Boolean),
  ]);
  const aniosDisponibles = Array.from(aniosSet).sort().reverse();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contabilidad, Gastos y Ganancias</h1>
          <p className="page-subtitle">
            Periodo activo: <strong>{etiquetaPeriodo(filtroConfig)}</strong>
          </p>
        </div>
      </div>

      {/* Filtros por Mes, Bimestre, Semestre y Año */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Calendar size={18} color="var(--accent)" />
          <h3 style={{ fontSize: '1rem' }}>Filtrar reporte contable</h3>
        </div>

        <div className="form-grid">
          <select value={anio} onChange={(e) => setAnio(e.target.value)}>
            {aniosDisponibles.map((a) => (
              <option key={a} value={a}>
                Año {a}
              </option>
            ))}
          </select>

          <select value={tipoPeriodo} onChange={(e) => handleTipoChange(e.target.value)}>
            <option value="mes">Por Mes</option>
            <option value="bimestre">Por Bimestre</option>
            <option value="semestre">Por Semestre</option>
            <option value="todos">Todo el año</option>
          </select>

          {tipoPeriodo === 'mes' && (
            <select value={valorPeriodo} onChange={(e) => setValorPeriodo(e.target.value)}>
              <option value="1">Enero</option>
              <option value="2">Febrero</option>
              <option value="3">Marzo</option>
              <option value="4">Abril</option>
              <option value="5">Mayo</option>
              <option value="6">Junio</option>
              <option value="7">Julio</option>
              <option value="8">Agosto</option>
              <option value="9">Septiembre</option>
              <option value="10">Octubre</option>
              <option value="11">Noviembre</option>
              <option value="12">Diciembre</option>
            </select>
          )}

          {tipoPeriodo === 'bimestre' && (
            <select value={valorPeriodo} onChange={(e) => setValorPeriodo(e.target.value)}>
              <option value="1">1er Bimestre (Ene - Feb)</option>
              <option value="2">2do Bimestre (Mar - Abr)</option>
              <option value="3">3er Bimestre (May - Jun)</option>
              <option value="4">4to Bimestre (Jul - Ago)</option>
              <option value="5">5to Bimestre (Sep - Oct)</option>
              <option value="6">6to Bimestre (Nov - Dic)</option>
            </select>
          )}

          {tipoPeriodo === 'semestre' && (
            <select value={valorPeriodo} onChange={(e) => setValorPeriodo(e.target.value)}>
              <option value="1">1er Semestre (Ene - Jun)</option>
              <option value="2">2do Semestre (Jul - Dic)</option>
            </select>
          )}
        </div>
      </div>

      {/* Tarjetas de sumatorias */}
      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Ventas del Periodo</div>
          <div className="kpi-value" style={{ color: 'var(--accent)' }}>
            ${totalVentas.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </div>
          <div className="page-subtitle" style={{ marginTop: '4px' }}>
            {ventasFiltradas.length} venta(s)
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">Ganancia Bruta (Margen piezas)</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>
            ${gananciaBruta.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">Gastos del Periodo</div>
          <div className="kpi-value" style={{ color: 'var(--danger)' }}>
            ${totalGastos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </div>
          <div className="page-subtitle" style={{ marginTop: '4px' }}>
            {gastosFiltrados.length} gasto(s)
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">Ganancia Neta</div>
          <div
            className="kpi-value"
            style={{ color: gananciaNeta >= 0 ? 'var(--success)' : 'var(--danger)' }}
          >
            ${gananciaNeta.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Registro de gastos */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Wallet size={18} color="var(--warning)" />
          <h3 style={{ fontSize: '1rem' }}>Registrar gasto</h3>
        </div>

        <form onSubmit={handleGastoSubmit} className="form-grid">
          <input
            name="concepto"
            placeholder="Concepto (ej. Renta local, Luz, Flete)"
            value={formGasto.concepto}
            onChange={handleGastoChange}
            required
          />
          <select name="categoria" value={formGasto.categoria} onChange={handleGastoChange}>
            <option value="Operación">Operación</option>
            <option value="Renta y Servicios">Renta y Servicios</option>
            <option value="Nómina">Nómina</option>
            <option value="Logística / Fletes">Logística / Fletes</option>
            <option value="Impuestos">Impuestos</option>
            <option value="Otros">Otros</option>
          </select>
          <input
            type="number"
            step="0.01"
            min="0.01"
            name="monto"
            placeholder="Monto ($)"
            value={formGasto.monto}
            onChange={handleGastoChange}
            required
          />
          <input
            type="date"
            name="fecha"
            value={formGasto.fecha}
            onChange={handleGastoChange}
            required
          />
          <button type="submit">
            <Receipt size={18} />
            Guardar gasto
          </button>
        </form>
      </div>

      {/* Tabla de gastos del periodo */}
      <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <TrendingUp size={18} /> Gastos registrados en el periodo
      </h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Concepto</th>
              <th>Categoría</th>
              <th>Monto</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {gastosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No hay gastos registrados para este periodo.
                </td>
              </tr>
            ) : (
              gastosFiltrados.map((g) => (
                <tr key={g.id}>
                  <td>{g.fecha}</td>
                  <td><strong>{g.concepto}</strong></td>
                  <td>{g.categoria}</td>
                  <td style={{ color: 'var(--danger)', fontWeight: 600 }}>
                    -${Number(g.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-secondary btn-icon"
                      onClick={() => {
                        if (window.confirm(`¿Borrar el gasto "${g.concepto}"?`)) {
                          eliminarGasto(g.id);
                        }
                      }}
                      title="Eliminar gasto"
                    >
                      <Trash2 size={14} color="var(--danger)" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}