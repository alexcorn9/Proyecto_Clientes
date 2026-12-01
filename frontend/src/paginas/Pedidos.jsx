// Pantalla del administrador: importar, listar y eliminar pedidos (RF-12 a RF-14).
import { useEffect, useState } from 'react';
import Tabla from '../componentes/Tabla.jsx';
import { pedir, subirArchivo, formatoFecha } from '../api.js';

const COLUMNAS = [
  { campo: 'numero', titulo: 'Pedido' },
  { campo: 'cliente', titulo: 'Cliente' },
  { campo: 'producto', titulo: 'Producto' },
  { campo: 'cantidad', titulo: 'Cantidad' },
  { campo: 'cajasTotales', titulo: 'Cajas', mostrar: (p) => `${p.cajasGeneradas} / ${p.cajasTotales}` },
  { campo: 'fecha', titulo: 'Fecha', mostrar: (p) => formatoFecha(p.fecha) },
  { campo: 'estatus', titulo: 'Estatus', mostrar: (p) => <span className={'estatus ' + p.estatus.replace(' ', '-')}>{p.estatus}</span> },
  {
    campo: 'porcentaje',
    titulo: 'Avance',
    mostrar: (p) => (
      <div className="barra-avance">
        <div style={{ width: p.porcentaje + '%' }} />
        <span>{p.porcentaje}%</span>
      </div>
    ),
  },
];

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [archivo, setArchivo] = useState(null);
  const [mensaje, setMensaje] = useState('');

  async function cargar() {
    setPedidos(await pedir('/api/pedidos'));
  }
  useEffect(() => { cargar(); }, []);

  async function importar() {
    try {
      const r = await subirArchivo('/api/pedidos/importar', archivo);
      setMensaje(`Importados: ${r.importados}. Omitidos (repetidos o inválidos): ${r.omitidos}.`);
      cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  }

  async function eliminar(pedido) {
    if (!confirm(`¿Eliminar el pedido ${pedido.numero}?`)) return;
    try {
      await pedir(`/api/pedidos/${pedido.numero}`, 'DELETE');
      cargar();
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <>
      <div className="importar">
        <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => setArchivo(e.target.files[0])} />
        <button className="boton" disabled={!archivo} onClick={importar}>Importar pedidos</button>
        {mensaje && <span className="mensaje">{mensaje}</span>}
      </div>
      <Tabla
        columnas={COLUMNAS}
        filas={pedidos}
        acciones={(p) =>
          p.estatus === 'no iniciado'
            ? <button className="icono" title="Eliminar" onClick={() => eliminar(p)}>🗑️</button>
            : null
        }
      />
    </>
  );
}
