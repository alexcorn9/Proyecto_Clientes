// Autenticación con tokens JWT.
const jwt = require('jsonwebtoken');

const SECRETO = process.env.JWT_SECRET || 'cambia-este-secreto';

// Crea un token con los datos básicos del usuario. Dura 12 horas.
function crearToken(empleado) {
  const datos = {
    numero: empleado.numero,
    nombre: `${empleado.nombre} ${empleado.apellido}`,
    rol: empleado.rol,
    turno: empleado.turno,
  };
  return jwt.sign(datos, SECRETO, { expiresIn: '12h' });
}

// Middleware: revisa que la petición traiga un token válido
// en el encabezado "Authorization: Bearer <token>".
function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.replace('Bearer ', '');
  try {
    req.usuario = jwt.verify(token, SECRETO); // ahora sabemos quién hace la petición
    next();
  } catch {
    res.status(401).json({ error: 'Sesión inválida o expirada' });
  }
}

// Middleware: deja pasar solo a un rol (RNF-02)
function soloRol(rol) {
  return (req, res, next) => {
    if (req.usuario.rol !== rol) return res.status(403).json({ error: 'No tienes permiso' });
    next();
  };
}

module.exports = { crearToken, verificarToken, soloRol };
