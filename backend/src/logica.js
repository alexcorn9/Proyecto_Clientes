// Funciones de apoyo que usan varias rutas.
const { Pedido, Etiqueta, Bitacora } = require('./modelos');

// Un turno dura 8 horas. El operador solo puede borrar etiquetas de su turno
// y el reporte del turno toma las etiquetas de las últimas 8 horas.
function inicioDelTurno() {
  return new Date(Date.now() - 8 * 60 * 60 * 1000);
}

// Piezas que lleva una caja: todas llevan "piezasPorCaja",
// excepto la última, que lleva lo que sobre.
function piezasDeCaja(pedido, caja) {
  if (caja < pedido.cajasTotales) return pedido.piezasPorCaja;
  return pedido.cantidad - pedido.piezasPorCaja * (pedido.cajasTotales - 1);
}

// Número de la siguiente caja libre del pedido (1, 2, 3...).
// Regresa null si ya se generaron todas (RF-22: no se generan etiquetas de más).
async function siguienteCaja(pedido) {
  const usadas = await Etiqueta.find({ pedido: pedido.numero }).distinct('caja');
  for (let caja = 1; caja <= pedido.cajasTotales; caja++) {
    if (!usadas.includes(caja)) return caja;
  }
  return null;
}

// Vuelve a contar las etiquetas del pedido y actualiza su estatus (RF-15).
async function actualizarAvance(numeroPedido) {
  const pedido = await Pedido.findOne({ numero: numeroPedido });
  if (!pedido) return;
  const generadas = await Etiqueta.countDocuments({ pedido: numeroPedido });
  pedido.cajasGeneradas = generadas;
  if (generadas === 0) pedido.estatus = 'no iniciado';
  else if (generadas >= pedido.cajasTotales) pedido.estatus = 'terminado';
  else pedido.estatus = 'progreso';
  await pedido.save();
}

// Guarda un registro en la bitácora (RF-21).
async function registrar(accion, numeroEtiqueta, usuario, detalle = '') {
  await Bitacora.create({
    accion,
    etiqueta: numeroEtiqueta,
    detalle,
    empleadoNumero: usuario.numero,
    empleadoNombre: usuario.nombre,
  });
}

module.exports = { inicioDelTurno, piezasDeCaja, siguienteCaja, actualizarAvance, registrar };
