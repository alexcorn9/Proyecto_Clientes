# Sistema BIC – Control de etiquetas

Sistema web para generar, guardar e imprimir etiquetas de producción por caja.

**En línea:**
- Frontend: <https://molina-fe.jorgeup.fun>
- Backend (API): <https://molina-be.jorgeup.fun>

| Parte | Tecnología | Carpeta |
|---|---|---|
| Backend (API) | Node.js + Express + MongoDB (Mongoose) + JWT | [`backend/`](backend/README.md) |
| Frontend | React + Vite | [`frontend/`](frontend/README.md) |
| Base de datos | MongoDB Atlas (servicio externo en la nube) | — |
| Despliegue | Docker Compose + Nginx en una EC2 de AWS, Cloudflare para los subdominios | `docker-compose.yml`, `nginx/` |

## ¿Cómo funciona? (resumen para explicar)

```
Navegador ──► Cloudflare ──► EC2 (AWS) ──► Nginx (puerto 80)
                                              ├─ molina-fe.jorgeup.fun  → contenedor frontend (React)
                                              └─ molina-be.jorgeup.fun  → contenedor backend (Express) ──► MongoDB Atlas
```

1. El usuario entra a `molina-fe.jorgeup.fun`. Cloudflare manda la petición a la IP de la EC2.
2. **Nginx** mira el subdominio: si es el del frontend, entrega la app de React; si es el de la API, se la pasa al backend y agrega los encabezados **CORS**.
3. El usuario inicia sesión: el backend revisa la contraseña (cifrada con **bcrypt**) y regresa un **token JWT**.
4. En cada petición el frontend manda `Authorization: Bearer <token>`. El backend verifica el token y el **rol** (operador o admin).
5. Los datos se guardan en **MongoDB Atlas**, que está fuera de la máquina virtual.

### Reglas de negocio importantes
- **Cajas por pedido** = `cantidad / 50` redondeado hacia arriba (50 piezas por caja, se cambia con `PIEZAS_POR_CAJA`). La última caja lleva las piezas que sobren.
- El sistema **no deja generar más etiquetas** que cajas tiene el pedido.
- Estatus del pedido: `no iniciado` → `progreso` (al generar la primera etiqueta) → `terminado` (al generar la última).
- Un pedido solo se puede eliminar si está `no iniciado`.
- El operador solo puede eliminar etiquetas suyas de su turno (últimas 8 horas). El administrador no puede eliminar etiquetas.
- Cada crear / editar / reimprimir / eliminar queda en la **bitácora** (se ve en el botón 👁️ de cada etiqueta).

### Usuarios de prueba
Se crean solos la primera vez que arranca el backend con la base vacía:

| Número | Contraseña | Rol |
|---|---|---|
| 1 | admin123 | Administrador |
| 2 | operador123 | Operador (Alejandro Cornejo) |

El archivo [`ejemplos/pedidos_clientes.csv`](ejemplos/pedidos_clientes.csv) sirve para probar la importación de pedidos.

---

## 1. Correrlo en tu computadora

Necesitas [Node.js 20+](https://nodejs.org) y una base de datos de MongoDB Atlas (paso 2.1).

```bash
# Terminal 1: backend
cd backend
cp .env.example .env     # y pon tu MONGO_URI
npm install
npm run dev              # http://localhost:3000

# Terminal 2: frontend
cd frontend
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

---

## 2. Desplegar en AWS

### 2.1 MongoDB Atlas (base de datos externa)
1. Crea una cuenta en <https://www.mongodb.com/atlas> y un clúster **gratis (M0)**.
2. *Database Access* → crea un usuario y contraseña.
3. *Network Access* → agrega `0.0.0.0/0` (o la IP de tu EC2).
4. *Connect* → *Drivers* → copia la cadena `mongodb+srv://...` y agrégale `/bic` antes del `?`.
   Ejemplo: `mongodb+srv://usuario:contra@cluster0.abc.mongodb.net/bic?retryWrites=true&w=majority`

### 2.2 Máquina virtual EC2
1. En la consola de AWS → EC2 → *Launch instance*: **Ubuntu 24.04**, tipo `t2.micro` o `t3.micro`, crea/descarga un *key pair* (`.pem`).
2. En *Security group* permite **SSH (22)** y **HTTP (80)**.
3. (Recomendado) *Elastic IP* → asígnala a la instancia para que la IP no cambie.
4. Conéctate:
   ```bash
   ssh -i tu-llave.pem ubuntu@IP_DE_TU_EC2
   ```
5. Instala Docker:
   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker ubuntu && exit   # vuelve a entrar por ssh después
   ```

### 2.3 Cloudflare (subdominios)
1. Agrega tu dominio en Cloudflare (y cambia los *nameservers* donde lo compraste).
2. *DNS* → agrega dos registros **A** que apunten a la IP de la EC2, con la nube naranja (*Proxied*) activada:
   - `molina-fe` → IP de la EC2 (frontend)
   - `molina-be` → IP de la EC2 (backend)
3. *SSL/TLS* → modo **Flexible** (Cloudflare pone el HTTPS; la EC2 solo usa el puerto 80).

### 2.4 Subir el código y arrancar
```bash
git clone <URL-de-tu-repositorio> bic && cd bic
cp .env.example .env                  # pon FRONT_DOMAIN y API_DOMAIN
cp backend/.env.example backend/.env  # pon MONGO_URI y JWT_SECRET
docker compose up -d --build
```
Listo: abre `https://molina-fe.jorgeup.fun`.

Comandos útiles:
```bash
docker compose ps              # ver contenedores
docker compose logs -f backend # ver errores del backend
docker compose up -d --build   # volver a construir después de un git pull
```

---

## Mapa de requerimientos

| Requerimiento | Dónde está |
|---|---|
| RF-01 a RF-03 Login, menú por rol, nombre y rol | `backend/src/rutas/login.js`, `frontend/src/App.jsx` |
| RF-04 a RF-08 Generar etiqueta, caja/piezas automáticas, vista previa PDF, guardar e imprimir | `frontend/src/paginas/GenerarEtiqueta.jsx`, `backend/src/rutas/etiquetas.js`, `backend/src/pdf.js` |
| RF-09 a RF-11 Reimpresiones y reporte del turno (Excel) | `frontend/src/paginas/Reimpresiones.jsx` |
| RF-12 a RF-15, RF-22 Pedidos: importar, listar, eliminar, estatus, etiquetas necesarias | `backend/src/rutas/pedidos.js`, `backend/src/logica.js` |
| RF-16 Empleados | `backend/src/rutas/empleados.js`, `frontend/src/paginas/Empleados.jsx` |
| RF-17 a RF-19 Etiquetas (admin) y Excel | `frontend/src/paginas/Etiquetas.jsx` |
| RF-20 Filtro, orden y paginación | `frontend/src/componentes/Tabla.jsx` |
| RF-21 Bitácora | modelo `Bitacora` en `backend/src/modelos.js` |
| RNF-05 Contraseñas cifradas | bcrypt en `backend/src/rutas/empleados.js` |
| RNF-06 Respaldos diarios | MongoDB Atlas (en planes de pago se activan *Backups*; en M0 se puede usar `mongodump` con un cron) |
