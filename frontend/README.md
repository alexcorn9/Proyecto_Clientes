# Frontend – Sistema BIC

Aplicación web en **React** (creada con **Vite**). No usa librerías extra: solo React.

## Correrlo
```bash
cp .env.example .env   # VITE_API_URL = dirección del backend
npm install
npm run dev            # http://localhost:5173
```
Con Docker (la dirección del backend se pone al construir):
```bash
docker build --build-arg VITE_API_URL=http://localhost:3000 -t bic-frontend .
docker run -p 8080:80 bic-frontend
```

## Archivos
| Archivo | Qué hace |
|---|---|
| `src/App.jsx` | Muestra el login o el sistema; arma el menú según el rol |
| `src/api.js` | Funciones para llamar al backend (manda el token JWT) |
| `src/componentes/Tabla.jsx` | Tabla con filtro, orden por columna y paginación |
| `src/componentes/ListaEtiquetas.jsx` | Lista de etiquetas con imprimir / editar / ver / eliminar |
| `src/componentes/Modal.jsx` | Ventana emergente |
| `src/paginas/Login.jsx` | Inicio de sesión |
| `src/paginas/GenerarEtiqueta.jsx` | Operador: generar, ver PDF e imprimir |
| `src/paginas/Reimpresiones.jsx` | Operador: sus etiquetas y reporte del turno |
| `src/paginas/Pedidos.jsx` | Admin: importar y ver pedidos |
| `src/paginas/Empleados.jsx` | Admin: empleados |
| `src/paginas/Etiquetas.jsx` | Admin: todas las etiquetas y Excel |
| `src/estilos.css` | Estilos |

## ¿Cómo se guarda la sesión?
Al iniciar sesión, el backend regresa un **token JWT**. Se guarda en `localStorage` y `api.js` lo manda en cada petición
(`Authorization: Bearer <token>`). Si el token vence, se cierra la sesión sola.
