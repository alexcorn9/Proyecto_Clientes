# Backend – Sistema BIC

API REST hecha con **Node.js + Express** (módulos `import`/`export`, misma estructura que el proyecto base `audiovisual-back`), base de datos **MongoDB Atlas** (con Mongoose) y login con **JWT**.

## Correrlo
```bash
cp .env.example .env   # llena MONGO_URI y JWT_SECRET
npm install
npm run dev            # http://localhost:3000
```
Con Docker:
```bash
docker build -t bic-backend .
docker run -p 3000:3000 --env-file .env bic-backend
```

## Archivos
| Archivo | Qué hace |
|---|---|
| `src/app.js` | Arranca Express, registra las rutas y crea los usuarios de prueba |
| `src/config/db.js` | Conexión a MongoDB Atlas (si falla, el servidor se detiene) |
| `src/middleware/errors.js` | Manejador de errores: responde en JSON y oculta el detalle si `MODE=production` |
| `src/modelos.js` | Colecciones: Empleado, Pedido, Etiqueta, Bitacora |
| `src/auth.js` | Crear y verificar tokens JWT, revisar el rol |
| `src/logica.js` | Siguiente caja libre, piezas por caja, estatus del pedido, bitácora |
| `src/pdf.js` | Dibuja la etiqueta en PDF |
| `src/rutas/*.js` | Las rutas de la API |

## Rutas (todas menos login necesitan `Authorization: Bearer <token>`)
| Método | Ruta | Quién | Qué hace |
|---|---|---|---|
| POST | `/api/login` | todos | `{numero, password}` → `{token, usuario}` |
| GET | `/api/pedidos` | todos | Lista de pedidos con avance |
| POST | `/api/pedidos/importar` | admin | Sube `.csv`/`.xlsx` (campo `archivo`) |
| DELETE | `/api/pedidos/:numero` | admin | Solo si está "no iniciado" |
| GET/POST | `/api/empleados` | admin | Listar / agregar |
| PUT/DELETE | `/api/empleados/:numero` | admin | Editar / eliminar |
| GET | `/api/etiquetas` | todos | Operador: las suyas. Admin: todas |
| GET | `/api/etiquetas/siguiente?pedido=N` | todos | Caja y piezas de la siguiente etiqueta |
| GET | `/api/etiquetas/vista-previa?pedido=N` | todos | PDF de la siguiente etiqueta (sin guardar) |
| POST | `/api/etiquetas` | operador | `{pedido}` → guarda la etiqueta |
| GET | `/api/etiquetas/:numero/pdf` | todos | PDF de una etiqueta |
| POST | `/api/etiquetas/:numero/reimprimir` | todos | Registra la reimpresión |
| GET | `/api/etiquetas/:numero/historial` | todos | Bitácora de la etiqueta |
| PUT | `/api/etiquetas/:numero` | todos | `{pedido}` cambia la etiqueta de pedido |
| DELETE | `/api/etiquetas/:numero` | operador | Solo las suyas, de su turno |
| GET | `/api/etiquetas/excel` | admin | Excel con todas las etiquetas |
| GET | `/api/etiquetas/reporte-turno` | todos | Excel: etiquetas del turno + avance de pedidos |

## Formato del archivo de pedidos
```
id_pedido,id_cliente,cliente,producto,cantidad
1,1,Papelería El Lápiz,Azul,150
```
