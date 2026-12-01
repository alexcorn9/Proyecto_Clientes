// Pantalla del administrador: todas las etiquetas y descarga en Excel (RF-17 a RF-19).
// El administrador no puede eliminar etiquetas.
import ListaEtiquetas from '../componentes/ListaEtiquetas.jsx';
import { descargar, formatoFecha } from '../api.js';

const COLUMNAS = [
  { campo: 'numero', titulo: 'Id' },
  { campo: 'pedido', titulo: 'Pedido' },
  { campo: 'cliente', titulo: 'Cliente' },
  { campo: 'producto', titulo: 'Producto' },
  { campo: 'caja', titulo: 'Caja' },
  { campo: 'fecha', titulo: 'Fecha', mostrar: (e) => formatoFecha(e.fecha) },
  { campo: 'empleadoNombre', titulo: 'Empleado' },
];

export default function Etiquetas() {
  return (
    <>
      <ListaEtiquetas columnas={COLUMNAS} />
      <div className="derecha">
        <button className="boton" onClick={() => descargar('/api/etiquetas/excel', 'etiquetas.xlsx')}>
          Descargar Excel
        </button>
      </div>
    </>
  );
}
