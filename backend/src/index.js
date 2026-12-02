// Punto de entrada del backend.
require('dotenv').config(); // lee las variables del archivo .env
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Empleado } = require('./modelos');

const app = express();
app.use(express.json());

// CORS: permite que el frontend (otro dominio) llame a esta API.
// En producción lo hace Nginx (ver nginx/default.conf.template), por eso aquí
// solo se activa cuando CORS_EN_BACKEND=true (por ejemplo, al programar en tu compu).
if (process.env.CORS_EN_BACKEND === 'true') {
  app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
}

// Rutas
app.get('/', (req, res) => res.json({ mensaje: 'API Sistema BIC funcionando' }));
app.use('/api/login', require('./rutas/login'));
app.use('/api/empleados', require('./rutas/empleados'));
app.use('/api/pedidos', require('./rutas/pedidos'));
app.use('/api/etiquetas', require('./rutas/etiquetas'));

// Si algo falla en cualquier ruta (Express 5 atrapa también los errores de funciones async),
// responde con un error en JSON
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error en el servidor: ' + err.message });
});

// Crea dos usuarios de prueba la primera vez (cuando no hay empleados)
async function crearUsuariosIniciales() {
  if ((await Empleado.countDocuments()) > 0) return;
  await Empleado.create([
    { numero: 1, nombre: 'Admin', apellido: 'BIC', turno: 'Matutino', rol: 'admin', password: await bcrypt.hash('admin123', 10) },
    { numero: 2, nombre: 'Alejandro', apellido: 'Cornejo', turno: 'Matutino', rol: 'operador', password: await bcrypt.hash('operador123', 10) },
  ]);
  console.log('Usuarios iniciales creados: 1/admin123 (admin) y 2/operador123 (operador)');
}

async function iniciar() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Conectado a MongoDB');
  await crearUsuariosIniciales();
  const puerto = process.env.PORT || 3000;
  app.listen(puerto, () => console.log(`API escuchando en el puerto ${puerto}`));
}

iniciar();
