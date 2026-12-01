// Pantalla del operador: sus etiquetas, reimprimir/editar/ver/eliminar y reporte del turno (RF-09 a RF-11).
import ListaEtiquetas from '../componentes/ListaEtiquetas.jsx';
import { descargar, formatoFecha } from '../api.js';

const COLUMNAS = [
  { campo: 'pedido', titulo: 'Pedido' },
  { campo: 'cliente', titulo: 'Cliente' },
  { campo: 'producto', titulo: 'Producto' },
  { campo: 'caja', titulo: 'Caja' },
  { campo: 'fecha', titulo: 'Fecha', mostrar: (e) => formatoFecha(e.fecha) },
];

export default function Reimpresiones() {
  return (
    <>
      <ListaEtiquetas columnas={COLUMNAS} permitirEliminar />
      <div className="derecha">
        <button className="boton" onClick={() => descargar('/api/etiquetas/reporte-turno', 'reporte-turno.xlsx')}>
          Descargar reporte del turno
        </button>
      </div>
    </>
  );
}
