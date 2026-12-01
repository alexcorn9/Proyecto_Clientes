// CRUD de empleados (RF-16). Solo el administrador.
const express = require('express');
const bcrypt = require('bcryptjs');
const { Empleado } = require('../modelos');
const { verificarToken, soloRol } = require('../auth');

const router = express.Router();
router.use(verificarToken, soloRol('admin'));

// Listar (sin la contraseña)
router.get('/', async (req, res) => {
  const empleados = await Empleado.find().select('-password').sort('numero');
  res.json(empleados);
});

// Agregar
router.post('/', async (req, res) => {
  const { numero, nombre, apellido, turno, password, rol } = req.body;
  if (!numero || !nombre || !apellido || !turno || !password) {
    return res.status(400).json({ error: 'Faltan datos' });
  }
  if (await Empleado.findOne({ numero })) {
    return res.status(400).json({ error: 'Ya existe un empleado con ese número' });
  }
  const cifrada = await bcrypt.hash(password, 10);
  await Empleado.create({ numero, nombre, apellido, turno, rol, password: cifrada });
  res.status(201).json({ ok: true });
});

// Editar (la contraseña solo se cambia si se escribe una nueva)
router.put('/:numero', async (req, res) => {
  const { nombre, apellido, turno, password, rol } = req.body;
  const cambios = { nombre, apellido, turno, rol };
  if (password) cambios.password = await bcrypt.hash(password, 10);
  const empleado = await Empleado.findOneAndUpdate({ numero: req.params.numero }, cambios);
  if (!empleado) return res.status(404).json({ error: 'Empleado no encontrado' });
  res.json({ ok: true });
});

// Eliminar
router.delete('/:numero', async (req, res) => {
  if (Number(req.params.numero) === req.usuario.numero) {
    return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
  }
  await Empleado.deleteOne({ numero: req.params.numero });
  res.json({ ok: true });
});

module.exports = router;
