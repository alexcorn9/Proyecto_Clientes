// Modelos de la base de datos (MongoDB con Mongoose).
// Cada modelo es una "colección" (como una tabla) en MongoDB.
import mongoose from 'mongoose';

// ---------- Empleado ----------
const empleadoSchema = new mongoose.Schema({
  numero: { type: Number, required: true, unique: true }, // número de empleado (sirve para iniciar sesión)
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  turno: { type: String, enum: ['Matutino', 'Vespertino', 'Nocturno'], required: true },
  password: { type: String, required: true }, // se guarda CIFRADA con bcrypt (RNF-05)
  rol: { type: String, enum: ['operador', 'admin'], default: 'operador' },
});

// ---------- Pedido ----------
// Los clientes y productos no tienen pantalla propia: vienen dentro del pedido importado.
const pedidoSchema = new mongoose.Schema(
  {
    numero: { type: Number, required: true, unique: true }, // id_pedido del archivo
    idCliente: Number,
    cliente: String,
    producto: String, // Azul, Rojo, Negro...
    cantidad: Number, // piezas totales del pedido
    piezasPorCaja: Number,
    cajasTotales: Number, // etiquetas necesarias (se calcula al importar, RF-22)
    cajasGeneradas: { type: Number, default: 0 },
    estatus: { type: String, enum: ['no iniciado', 'progreso', 'terminado'], default: 'no iniciado' },
    fecha: { type: Date, default: Date.now },
  },
  { toJSON: { virtuals: true } } // para que "porcentaje" se envíe en el JSON
);

// Campo calculado: porcentaje de avance del pedido
pedidoSchema.virtual('porcentaje').get(function () {
  if (!this.cajasTotales) return 0;
  return Math.round((this.cajasGeneradas * 100) / this.cajasTotales);
});

// ---------- Etiqueta ----------
const etiquetaSchema = new mongoose.Schema({
  numero: { type: Number, required: true, unique: true }, // id de etiqueta
  pedido: Number,
  cliente: String,
  producto: String,
  caja: Number,
  piezas: Number,
  fecha: { type: Date, default: Date.now },
  empleadoNumero: Number, // quién la generó
  empleadoNombre: String,
});
// La misma caja no se puede repetir dentro de un pedido
etiquetaSchema.index({ pedido: 1, caja: 1 }, { unique: true });

// ---------- Bitácora (RF-21) ----------
// Guarda quién y cuándo crea, edita, reimprime o elimina una etiqueta.
const bitacoraSchema = new mongoose.Schema({
  accion: String, // crear | editar | reimprimir | eliminar
  etiqueta: Number,
  detalle: String,
  empleadoNumero: Number,
  empleadoNombre: String,
  fecha: { type: Date, default: Date.now },
});

export const Empleado = mongoose.model('Empleado', empleadoSchema);
export const Pedido = mongoose.model('Pedido', pedidoSchema);
export const Etiqueta = mongoose.model('Etiqueta', etiquetaSchema);
export const Bitacora = mongoose.model('Bitacora', bitacoraSchema);
