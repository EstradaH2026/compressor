import { createContext, useContext, useState, useEffect } from 'react';

const SistemaContext = createContext();

const TASA_IVA_MEXICO = 0.16;

function obtenerFechaLocalHoy() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const PRODUCTOS_INICIALES = [
  {
    id: 1,
    codigo: 'BAL-001',
    nombre: 'Balatas delanteras cerámicas',
    categoria: 'Frenos',
    precioCompra: 320,
    precioVenta: 550,
    stock: 15,
    stockMinimo: 5,
  },
  {
    id: 2,
    codigo: 'FIL-014',
    nombre: 'Filtro de aceite sintético',
    categoria: 'Motor',
    precioCompra: 110,
    precioVenta: 210,
    stock: 4,
    stockMinimo: 6,
  },
  {
    id: 3,
    codigo: 'BUJ-008',
    nombre: 'Juego de 4 bujías iridio',
    categoria: 'Encendido',
    precioCompra: 480,
    precioVenta: 790,
    stock: 9,
    stockMinimo: 3,
  },
];

export function SistemaProvider({ children }) {
  const [productos, setProductos] = useState(() => {
    const guardado = localStorage.getItem('autopartes_productos');
    return guardado ? JSON.parse(guardado) : PRODUCTOS_INICIALES;
  });

  const [clientes, setClientes] = useState(() => {
    const guardado = localStorage.getItem('autopartes_clientes');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [ventas, setVentas] = useState(() => {
    const guardado = localStorage.getItem('autopartes_ventas');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [gastos, setGastos] = useState(() => {
    const guardado = localStorage.getItem('autopartes_gastos');
    return guardado ? JSON.parse(guardado) : [];
  });

  useEffect(() => {
    localStorage.setItem('autopartes_productos', JSON.stringify(productos));
  }, [productos]);

  useEffect(() => {
    localStorage.setItem('autopartes_clientes', JSON.stringify(clientes));
  }, [clientes]);

  useEffect(() => {
    localStorage.setItem('autopartes_ventas', JSON.stringify(ventas));
  }, [ventas]);

  useEffect(() => {
    localStorage.setItem('autopartes_gastos', JSON.stringify(gastos));
  }, [gastos]);

  const agregarProducto = (nuevo) => {
    const productoConId = {
      ...nuevo,
      id: Date.now(),
      precioCompra: Number(nuevo.precioCompra),
      precioVenta: Number(nuevo.precioVenta),
      stock: Number(nuevo.stock),
      stockMinimo: Number(nuevo.stockMinimo ?? 3),
    };
    setProductos((prev) => [...prev, productoConId]);
  };

  const ajustarStock = (idProducto, cantidadDelta) => {
    setProductos((prev) =>
      prev.map((prod) =>
        prod.id === idProducto
          ? { ...prod, stock: Math.max(0, prod.stock + Number(cantidadDelta)) }
          : prod
      )
    );
  };

  const eliminarProducto = (idProducto) => {
    setProductos((prev) => prev.filter((prod) => prod.id !== idProducto));
  };

  const agregarCliente = (nuevoCliente) => {
    const clienteConId = {
      ...nuevoCliente,
      id: Date.now(),
      fechaRegistro: obtenerFechaLocalHoy(),
    };
    setClientes((prev) => [...prev, clienteConId]);
  };

  const eliminarCliente = (idCliente) => {
    setClientes((prev) => prev.filter((cliente) => cliente.id !== idCliente));
  };

  const registrarVenta = ({ cliente, items, tipoDocumento = 'remision' }) => {
    if (!cliente || !items || items.length === 0) return null;

    const normalizado = tipoDocumento === 'factura' ? 'factura' : 'remision';
    const esFactura = normalizado === 'factura';
    const tasaIva = esFactura ? TASA_IVA_MEXICO : 0;

    const subtotal = Number(
      items
        .reduce((acc, item) => acc + Number(item.precioVenta) * Number(item.cantidad), 0)
        .toFixed(2)
    );
    const iva = Number((subtotal * tasaIva).toFixed(2));
    const total = Number((subtotal + iva).toFixed(2));

    const costoTotal = Number(
      items
        .reduce((acc, item) => acc + Number(item.precioCompra) * Number(item.cantidad), 0)
        .toFixed(2)
    );
    const gananciaBruta = Number((total - costoTotal).toFixed(2));

    const nuevaVenta = {
      id: Date.now(),
      folio: String(Date.now()).slice(-6),
      fecha: obtenerFechaLocalHoy(),
      tipoDocumento: normalizado,
      tasaIva,
      subtotal,
      iva,
      clienteId: cliente.id,
      clienteNombre: cliente.nombre,
      clienteTaller: cliente.tallerOEmpresa || '',
      clienteTelefono: cliente.telefonoE || cliente.telefonoW || cliente.telefono || '',
      clienteRfc: cliente.rfc || '',
      items,
      total,
      costoTotal,
      gananciaBruta,
    };

    setProductos((prev) =>
      prev.map((prod) => {
        const vendido = items.find((i) => i.id === prod.id);
        if (!vendido) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - vendido.cantidad),
        };
      })
    );

    setVentas((prev) => [nuevaVenta, ...prev]);
    return nuevaVenta;
  };

  const limpiarHistorialVentas = () => {
    setVentas([]);
    localStorage.removeItem('autopartes_ventas');
  };

  const agregarGasto = (nuevoGasto) => {
    const gastoConId = {
      ...nuevoGasto,
      id: Date.now(),
      monto: Number(nuevoGasto.monto),
      fecha: nuevoGasto.fecha || obtenerFechaLocalHoy(),
    };
    setGastos((prev) => [gastoConId, ...prev]);
  };

  const eliminarGasto = (idGasto) => {
    setGastos((prev) => prev.filter((g) => g.id !== idGasto));
  };

  const cambiarEstadoCliente = (idCliente, nuevoEstado) => {
  setClientes((prev) =>
    prev.map((cliente) =>
      cliente.id === idCliente
        ? {
            ...cliente,
            estadoManual:
              nuevoEstado === 'activo' || nuevoEstado === 'inactivo'
                ? nuevoEstado
                : null,
          }
        : cliente
    )
  );
};

  return (
    <SistemaContext.Provider
      value={{
        productos,
        agregarProducto,
        ajustarStock,
        eliminarProducto,
        clientes,
        setClientes,
        agregarCliente,
        eliminarCliente,
        ventas,
        setVentas,
        registrarVenta,
        limpiarHistorialVentas,
        gastos,
        setGastos,
        agregarGasto,
        eliminarGasto,
        cambiarEstadoCliente,
      }}
    >
      {children}
    </SistemaContext.Provider>
  );
}

export const useSistema = () => useContext(SistemaContext);