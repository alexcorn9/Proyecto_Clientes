// Todas las llamadas al backend pasan por aquí.
export const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Encabezado con el token JWT guardado al iniciar sesión
function encabezados() {
  return { Authorization: 'Bearer ' + localStorage.getItem('token') };
}

// Si el token ya no sirve, cerramos la sesión
function revisarSesion(respuesta) {
  if (respuesta.status === 401 && localStorage.getItem('token')) {
    localStorage.clear();
    window.location.reload();
  }
}

// Petición que regresa JSON. Ejemplo: pedir('/api/pedidos') o pedir('/api/empleados', 'POST', datos)
export async function pedir(ruta, metodo = 'GET', cuerpo) {
  const respuesta = await fetch(API + ruta, {
    method: metodo,
    headers: { ...encabezados(), 'Content-Type': 'application/json' },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  revisarSesion(respuesta);
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error || 'Error en la petición');
  return datos;
}

// Sube un archivo (para importar pedidos)
export async function subirArchivo(ruta, archivo) {
  const formulario = new FormData();
  formulario.append('archivo', archivo);
  const respuesta = await fetch(API + ruta, { method: 'POST', headers: encabezados(), body: formulario });
  revisarSesion(respuesta);
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error || 'Error al subir el archivo');
  return datos;
}

// Pide un archivo (PDF o Excel) y regresa una URL temporal para mostrarlo o descargarlo
export async function pedirArchivo(ruta) {
  const respuesta = await fetch(API + ruta, { headers: encabezados() });
  revisarSesion(respuesta);
  if (!respuesta.ok) throw new Error((await respuesta.json()).error || 'Error al obtener el archivo');
  return URL.createObjectURL(await respuesta.blob());
}

// Descarga un archivo con el nombre indicado
export async function descargar(ruta, nombre) {
  const url = await pedirArchivo(ruta);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
}

// Abre el diálogo de impresión con el PDF de una etiqueta
export async function imprimirPdf(ruta) {
  const url = await pedirArchivo(ruta);
  const marco = document.createElement('iframe');
  marco.style.display = 'none';
  marco.src = url;
  document.body.appendChild(marco);
  marco.onload = () => {
    try {
      marco.contentWindow.print();
    } catch {
      window.open(url); // si el navegador no deja imprimir así, se abre en otra pestaña
    }
  };
}

export const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
