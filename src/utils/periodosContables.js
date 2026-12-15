export function coincideConPeriodo(fechaStr, { anio, tipoPeriodo, valorPeriodo }) {
  if (!fechaStr) return false;
  // Se espera formato YYYY-MM-DD
  const partes = fechaStr.split('-').map(Number);
  if (partes.length < 2) return false;

  const [anioItem, mesItem] = partes;
  if (anio && anioItem !== Number(anio)) return false;

  if (tipoPeriodo === 'todos') return true;
  if (tipoPeriodo === 'mes') return mesItem === Number(valorPeriodo);

  if (tipoPeriodo === 'bimestre') {
    const bimestreItem = Math.ceil(mesItem / 2); // 1-2 -> 1, 3-4 -> 2, ..., 11-12 -> 6
    return bimestreItem === Number(valorPeriodo);
  }

  if (tipoPeriodo === 'semestre') {
    const semestreItem = mesItem <= 6 ? 1 : 2; // 1-6 -> 1, 7-12 -> 2
    return semestreItem === Number(valorPeriodo);
  }

  return true;
}

export function etiquetaPeriodo({ anio, tipoPeriodo, valorPeriodo }) {
  const nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  if (tipoPeriodo === 'todos') return `Año ${anio} (Completo)`;
  if (tipoPeriodo === 'mes') return `${nombresMeses[Number(valorPeriodo) - 1]} ${anio}`;
  if (tipoPeriodo === 'bimestre') return `Bimestre ${valorPeriodo} · ${anio}`;
  if (tipoPeriodo === 'semestre') return `Semestre ${valorPeriodo} · ${anio}`;
  return `${anio}`;
}