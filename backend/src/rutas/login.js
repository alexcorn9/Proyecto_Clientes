// POST /api/login  -> inicia sesión con número de empleado y contraseña (RF-01)
const express = require('express');
const bcrypt = require('bcryptjs');
const { Empleado } = require('../modelos');
const { crearToken } = require('../auth');

const router = express.Router();

router.post('/', async (req, res) => {
  const { numero, password } = req.body;
  const empleado = await Empleado.findOne({ numero: Number(numero) });

  // Compara la contraseña escrita con la cifrada en la base de datos
  if (!empleado || !(await bcrypt.compare(password || '', empleado.password))) {
    return res.status(401).json({ error: 'Número de empleado o contraseña incorrectos' });
  }

  res.json({
    token: crearToken(empleado),
    usuario: {
      numero: empleado.numero,
      nombre: `${empleado.nombre} ${empleado.apellido}`,
      rol: empleado.rol,
      turno: empleado.turno,
    },
  });
});

module.exports = router;
