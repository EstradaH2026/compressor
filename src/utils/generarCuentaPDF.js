import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const TASA_IVA = 0.16;

function cargarImagenComoDataURL(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg'));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function generarCuentaPDF(venta, tipoDocumento) {
  const doc = new jsPDF();
  const tipo = (tipoDocumento || venta.tipoDocumento || 'remision').toLowerCase();
  const esFactura = tipo === 'factura';
  const factorIva = esFactura ? 1 + TASA_IVA : 1;

  // Franja superior corporativa IGT MOTORS (Rojo + Gris oscuro)
  doc.setFillColor(154, 227, 154);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setFillColor(154, 227, 154);
  doc.rect(0, 28, 210, 6, 'F');

  // Logo en esquina superior derecha
  const logoData = await cargarImagenComoDataURL('/icono-igt.jpeg');
  if (logoData) {
    doc.setFillColor(244, 244, 245);
    doc.roundedRect(148, 4, 48, 20, 2, 2, 'F');
    doc.addImage(logoData, 'JPEG', 150, 5.5, 44, 17);
  }

  doc.setTextColor(20, 20, 20);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(esFactura ? 'COMPRESSOR — FACTURA' : 'COMPRESSOR — REMISIÓN', 14, 14);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Folio: #${venta.folio}   |   Fecha: ${venta.fecha}`, 14, 22);

  // Datos del cliente
  doc.setTextColor(24, 24, 27);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Datos del Cliente', 14, 44);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  let y = 50;
  doc.text(`Nombre: ${venta.clienteNombre}`, 14, y);
  if (venta.clienteTaller) {
    y += 6;
    doc.text(`Taller / Empresa: ${venta.clienteTaller}`, 14, y);
  }
  if (venta.clienteTelefono) {
    y += 6;
    doc.text(`Teléfono: ${venta.clienteTelefono}`, 14, y);
  }
  if (venta.clienteRfc || esFactura) {
    y += 6;
    doc.text(`RFC: ${venta.clienteRfc || 'XAXX010101000'}`, 14, y);
  }

  // Filas: en factura llevan IVA 16% incluido; en remisión, precio base sin IVA
  const filas = venta.items.map((item) => {
    const precioBase = Number(item.precioVenta);
    const precioConIva = precioBase * factorIva;
    const importeFila = precioConIva * Number(item.cantidad);

    return [
      item.codigo,
      item.nombre,
      item.cantidad,
      `$${precioConIva.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      `$${importeFila.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
    ];
  });

  autoTable(doc, {
    startY: y + 8,
    head: [[
      'Código',
      'Autoparte',
      'Cant.',
      esFactura ? 'P. Unit. (c/IVA)' : 'P. Unitario',
      esFactura ? 'Importe (c/IVA)' : 'Importe',
    ]],
    body: filas,
    headStyles: {
      fillColor: [59, 53, 181],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [244, 244, 246],
    },
  });

  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 130;

  const subtotalBase =
    typeof venta.subtotal === 'number'
      ? venta.subtotal
      : venta.items.reduce((acc, item) => acc + Number(item.precioVenta) * Number(item.cantidad), 0);

  const ivaMonto = esFactura
    ? typeof venta.iva === 'number' && venta.iva > 0
      ? venta.iva
      : Number((subtotalBase * TASA_IVA).toFixed(2))
    : 0;

  const totalFinal = esFactura
    ? Number((subtotalBase + ivaMonto).toFixed(2))
    : subtotalBase;

  doc.setTextColor(24, 24, 27);
  if (esFactura) {
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Subtotal (sin IVA): $${subtotalBase.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      14,
      finalY
    );
    doc.text(
      `IVA (16%): $${ivaMonto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      14,
      finalY + 6
    );
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `TOTAL A PAGAR (c/IVA): $${totalFinal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      14,
      finalY + 15
    );
  } else {
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `TOTAL A PAGAR: $${totalFinal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      14,
      finalY
    );
  }

  const prefijo = esFactura ? 'Factura' : 'Remision';
  const nombreLimpio = venta.clienteNombre.replace(/\s+/g, '_');
  doc.save(`IGT_MOTORS_${prefijo}_${nombreLimpio}_Folio_${venta.folio}.pdf`);
}