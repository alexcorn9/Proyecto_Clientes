// Pedidos: listar, importar desde Excel/CSV y eliminar (RF-12, RF-13, RF-14, RF-22).
const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const { Pedido } = require('../modelos');
const { verificarToken, soloRol } = require('../auth');

const router = express.Router();
const subida = multer({ storage: multer.memoryStorage() }); // el archivo queda en memoria (req.file.buffer)
const PIEZAS_POR_CAJA = Number(process.env.PIEZAS_POR_CAJA || 50);

router.use(verificarToken);

// Listar pedidos (lo usan el admin y el operador para llenar las listas)
router.get('/', async (req, res) => {
  const pedidos = await Pedido.find().sort('numero');
  res.json(pedidos);
});

// Importar archivo .xlsx o .csv con columnas: id_pedido, id_cliente, cliente, producto, cantidad
router.post('/importar', soloRol('admin'), subida.single('archivo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se recibió ningún archivo' });

  // Leer el archivo. Los CSV se leen como texto UTF-8 para respetar acentos.
  const esCsv = req.file.originalname.toLowerCase().endsWith('.csv');
  const libro = esCsv
    ? XLSX.read(req.file.buffer.toString('utf8'), { type: 'string' })
    : XLSX.read(req.file.buffer, { type: 'buffer' });
  const hoja = libro.Sheets[libro.SheetNames[0]];
  const filas = XLSX.utils.sheet_to_json(hoja); // [{ id_pedido: 1, cliente: '...', ... }, ...]

  let importados = 0;
  let omitidos = 0;
  for (const fila of filas) {
    const numero = Number(fila.id_pedido);
    const cantidad = Number(fila.cantidad);
    // Se omiten filas inválidas o pedidos que ya existen
    if (!numero || !(cantidad > 0) || (await Pedido.findOne({ numero }))) {
      omitidos++;
      continue;
    }
    await Pedido.create({
      numero,
      idCliente: Number(fila.id_cliente),
      cliente: String(fila.cliente).trim(),
      producto: String(fila.producto).trim(),
      cantidad,
      piezasPorCaja: PIEZAS_POR_CAJA,
      // Etiquetas necesarias = cajas necesarias (redondeando hacia arriba)
      cajasTotales: Math.ceil(cantidad / PIEZAS_POR_CAJA),
    });
    importados++;
  }
  res.json({ importados, omitidos });
});

// Eliminar un pedido, solo si está "no iniciado"
router.delete('/:numero', soloRol('admin'), async (req, res) => {
  const pedido = await Pedido.findOne({ numero: req.params.numero });
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
  if (pedido.estatus !== 'no iniciado') {
    return res.status(400).json({ error: 'Solo se pueden eliminar pedidos no iniciados' });
  }
  await pedido.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
