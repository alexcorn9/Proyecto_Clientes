// Etiquetas: generar, listar, PDF, reimprimir, editar, eliminar, Excel y reporte del turno.
const express = require('express');
const XLSX = require('xlsx');
const { Pedido, Etiqueta, Bitacora } = require('../modelos');
const { verificarToken, soloRol } = require('../auth');
const { enviarPdfEtiqueta } = require('../pdf');
const { inicioDelTurno, piezasDeCaja, siguienteCaja, actualizarAvance, registrar } = require('../logica');

const router = express.Router();
router.use(verificarToken);

// Envía un archivo Excel al navegador. "hojas" = { 'Nombre de hoja': [ {col: valor}, ... ] }
function enviarExcel(res, nombreArchivo, hojas) {
  const libro = XLSX.utils.book_new();
  for (const [nombre, filas] of Object.entries(hojas)) {
    XLSX.utils.book_append_sheet(libro, XLSX.utils.json_to_sheet(filas), nombre);
  }
  const archivo = XLSX.write(libro, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
  res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(archivo);
}

const fechaTexto = (fecha) => new Date(fecha).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });

// Calcula los datos de la próxima etiqueta de un pedido (caja y piezas automáticas, RF-05)
async function datosSiguienteEtiqueta(numeroPedido) {
  const pedido = await Pedido.findOne({ numero: numeroPedido });
  if (!pedido) return { error: 'Pedido no encontrado' };
  const caja = await siguienteCaja(pedido);
  if (caja === null) return { error: 'Este pedido ya tiene todas sus etiquetas' };
  return {
    pedido: pedido.numero,
    cliente: pedido.cliente,
    producto: pedido.producto,
    caja,
    piezas: piezasDeCaja(pedido, caja),
  };
}

// ---------- Listar (RF-09, RF-17) ----------
// El operador ve las etiquetas que él generó; el administrador ve todas.
router.get('/', async (req, res) => {
  const filtro = req.usuario.rol === 'operador' ? { empleadoNumero: req.usuario.numero } : {};
  const etiquetas = await Etiqueta.find(filtro).sort('-numero');
  res.json(etiquetas);
});

// ---------- Datos de la siguiente etiqueta (para llenar Caja y Piezas) ----------
router.get('/siguiente', async (req, res) => {
  const datos = await datosSiguienteEtiqueta(req.query.pedido);
  if (datos.error) return res.status(400).json(datos);
  res.json(datos);
});

// ---------- Vista previa en PDF, sin guardar (RF-06) ----------
router.get('/vista-previa', async (req, res) => {
  const datos = await datosSiguienteEtiqueta(req.query.pedido);
  if (datos.error) return res.status(400).json(datos);
  enviarPdfEtiqueta(datos, res);
});

// ---------- Generar y guardar (RF-07) ----------
router.post('/', soloRol('operador'), async (req, res) => {
  const datos = await datosSiguienteEtiqueta(req.body.pedido);
  if (datos.error) return res.status(400).json(datos);

  const ultima = await Etiqueta.findOne().sort('-numero');
  const etiqueta = await Etiqueta.create({
    ...datos,
    numero: ultima ? ultima.numero + 1 : 1,
    empleadoNumero: req.usuario.numero,
    empleadoNombre: req.usuario.nombre,
  });
  await actualizarAvance(etiqueta.pedido); // pasa el pedido a "progreso" o "terminado"
  await registrar('crear', etiqueta.numero, req.usuario, `Pedido ${etiqueta.pedido}, caja ${etiqueta.caja}`);
  res.status(201).json(etiqueta);
});

// ---------- Descargar todas las etiquetas en Excel (RF-19) ----------
router.get('/excel', soloRol('admin'), async (req, res) => {
  const etiquetas = await Etiqueta.find().sort('numero');
  const filas = etiquetas.map((e) => ({
    'Id etiqueta': e.numero,
    Pedido: e.pedido,
    Cliente: e.cliente,
    Producto: e.producto,
    Caja: e.caja,
    Piezas: e.piezas,
    Fecha: fechaTexto(e.fecha),
    Empleado: e.empleadoNombre,
  }));
  enviarExcel(res, 'etiquetas.xlsx', { Etiquetas: filas });
});

// ---------- Reporte del turno (RF-11) ----------
// Hoja 1: etiquetas que imprimió el empleado en su turno. Hoja 2: avance de esos pedidos.
router.get('/reporte-turno', async (req, res) => {
  const etiquetas = await Etiqueta.find({
    empleadoNumero: req.usuario.numero,
    fecha: { $gte: inicioDelTurno() },
  }).sort('numero');

  const numerosPedidos = [...new Set(etiquetas.map((e) => e.pedido))];
  const pedidos = await Pedido.find({ numero: { $in: numerosPedidos } }).sort('numero');

  enviarExcel(res, 'reporte-turno.xlsx', {
    Etiquetas: etiquetas.map((e) => ({
      'Id etiqueta': e.numero,
      Pedido: e.pedido,
      Cliente: e.cliente,
      Producto: e.producto,
      Caja: e.caja,
      Piezas: e.piezas,
      Fecha: fechaTexto(e.fecha),
    })),
    'Avance de pedidos': pedidos.map((p) => ({
      Pedido: p.numero,
      Cliente: p.cliente,
      Producto: p.producto,
      'Cajas generadas': p.cajasGeneradas,
      'Cajas totales': p.cajasTotales,
      'Avance (%)': p.porcentaje,
      Estatus: p.estatus,
    })),
  });
});

// ---------- PDF de una etiqueta guardada (RF-18) ----------
router.get('/:numero/pdf', async (req, res) => {
  const etiqueta = await Etiqueta.findOne({ numero: req.params.numero });
  if (!etiqueta) return res.status(404).json({ error: 'Etiqueta no encontrada' });
  enviarPdfEtiqueta(etiqueta, res);
});

// ---------- Historial de una etiqueta (RF-21) ----------
router.get('/:numero/historial', async (req, res) => {
  const registros = await Bitacora.find({ etiqueta: req.params.numero }).sort('fecha');
  res.json(registros);
});

// ---------- Registrar una reimpresión (RF-10, RF-21) ----------
router.post('/:numero/reimprimir', async (req, res) => {
  await registrar('reimprimir', Number(req.params.numero), req.usuario);
  res.json({ ok: true });
});

// ---------- Editar: cambiar la etiqueta a otro pedido ----------
// Al elegir otro pedido, el cliente y el producto se toman de ese pedido.
router.put('/:numero', async (req, res) => {
  const etiqueta = await Etiqueta.findOne({ numero: req.params.numero });
  if (!etiqueta) return res.status(404).json({ error: 'Etiqueta no encontrada' });

  const pedidoAnterior = etiqueta.pedido;
  const nuevoPedido = Number(req.body.pedido);
  if (nuevoPedido === pedidoAnterior) return res.json(etiqueta); // no cambió nada

  const datos = await datosSiguienteEtiqueta(nuevoPedido);
  if (datos.error) return res.status(400).json(datos);

  Object.assign(etiqueta, datos); // pedido, cliente, producto, caja y piezas nuevos
  await etiqueta.save();
  await actualizarAvance(pedidoAnterior);
  await actualizarAvance(nuevoPedido);
  await registrar('editar', etiqueta.numero, req.usuario, `Pedido ${pedidoAnterior} → ${nuevoPedido}`);
  res.json(etiqueta);
});

// ---------- Eliminar ----------
// Solo el operador, solo sus etiquetas y solo las de su turno.
router.delete('/:numero', soloRol('operador'), async (req, res) => {
  const etiqueta = await Etiqueta.findOne({ numero: req.params.numero });
  if (!etiqueta) return res.status(404).json({ error: 'Etiqueta no encontrada' });
  if (etiqueta.empleadoNumero !== req.usuario.numero || etiqueta.fecha < inicioDelTurno()) {
    return res.status(403).json({ error: 'Solo puedes eliminar etiquetas de tu turno' });
  }
  await etiqueta.deleteOne();
  await actualizarAvance(etiqueta.pedido);
  await registrar('eliminar', etiqueta.numero, req.usuario, `Pedido ${etiqueta.pedido}, caja ${etiqueta.caja}`);
  res.json({ ok: true });
});

module.exports = router;
