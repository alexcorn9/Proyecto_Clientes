// Manejador de errores (basado en el del proyecto del profe).
// Si una ruta lanza un error (throw o un async que falla), llega aquí y responde en JSON.
// En producción (MODE=production) no se manda el "stack" para no mostrar detalles internos.
export const errorHandler = (err, req, res, next) => {
  // Si la ruta ya puso un código de error (400, 404...) se respeta; si no, es 500
  const statusCode = err.status || (res.statusCode >= 400 ? res.statusCode : 500);
  console.error(err);
  res.status(statusCode).json({
    error: err.message,
    stack: process.env.MODE === 'production' ? null : err.stack,
  });
};
