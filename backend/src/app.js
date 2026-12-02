// Punto de entrada del backend (misma estructura que el proyecto base del profe:
// app.js + config/db.js + middleware/errors.js + carpeta de rutas).
import 'dotenv/config'; // lee el archivo .env antes que todo lo demás
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import connectionMongoDB from './config/db.js';
import { errorHandler } from './middleware/errors.js';
import { Empleado } from './modelos.js';
import routerLogin from './rutas/login.js';
import routerEmpleados from './rutas/empleados.js';
import routerPedidos from './rutas/pedidos.js';
import routerEtiquetas from './rutas/etiquetas.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS: permite que el frontend (otro dominio) llame a esta API.
// En el servidor lo hace Nginx (ver nginx/default.conf.template), por eso aquí
// solo se activa cuando CORS_EN_BACKEND=true (por ejemplo, al programar en tu compu).
if (process.env.CORS_EN_BACKEND === 'true') {
  app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
}

// Rutas
app.get('/', (req, res) => res.json({ mensaje: 'API Sistema BIC funcionando' }));
app.use('/api/login', routerLogin);
app.use('/api/empleados', routerEmpleados);
app.use('/api/pedidos', routerPedidos);
app.use('/api/etiquetas', routerEtiquetas);

// Siempre al final: atrapa los errores de cualquier ruta
app.use(errorHandler);

// Crea dos usuarios de prueba la primera vez (cuando no hay empleados)
async function crearUsuariosIniciales() {
  if ((await Empleado.countDocuments()) > 0) return;
  await Empleado.create([
    { numero: 1, nombre: 'Admin', apellido: 'BIC', turno: 'Matutino', rol: 'admin', password: await bcrypt.hash('admin123', 10) },
    { numero: 2, nombre: 'Alejandro', apellido: 'Cornejo', turno: 'Matutino', rol: 'operador', password: await bcrypt.hash('operador123', 10) },
  ]);
  console.log('Usuarios iniciales creados: 1/admin123 (admin) y 2/operador123 (operador)');
}

await connectionMongoDB();
await crearUsuariosIniciales();
app.listen(PORT, () => console.log(`API escuchando en el puerto ${PORT}`));
