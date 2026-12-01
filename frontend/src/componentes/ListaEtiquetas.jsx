// Lista de etiquetas con botones Imprimir, Editar, Ver y (opcional) Eliminar.
// La usan "Reimpresiones" (operador) y "Etiquetas" (administrador).
import { useEffect, useState } from 'react';
import Tabla from './Tabla.jsx';
import Modal from './Modal.jsx';
import { pedir, pedirArchivo, imprimirPdf, formatoFecha } from '../api.js';

export default function ListaEtiquetas({ columnas, permitirEliminar }) {
  const [etiquetas, setEtiquetas] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [viendo, setViendo] = useState(null); // { etiqueta, pdf, historial }
  const [editando, setEditando] = useState(null); // { etiqueta, pedido }

  async function cargar() {
    setEtiquetas(await pedir('/api/etiquetas'));
    setPedidos(await pedir('/api/pedidos'));
  }
  useEffect(() => { cargar(); }, []);

  async function reimprimir(etiqueta) {
    await pedir(`/api/etiquetas/${etiqueta.numero}/reimprimir`, 'POST'); // queda en la bitácora
    await imprimirPdf(`/api/etiquetas/${etiqueta.numero}/pdf`);
  }

  async function ver(etiqueta) {
    const pdf = await pedirArchivo(`/api/etiquetas/${etiqueta.numero}/pdf`);
    const historial = await pedir(`/api/etiquetas/${etiqueta.numero}/historial`);
    setViendo({ etiqueta, pdf, historial });
  }

  async function guardarEdicion() {
    try {
      await pedir(`/api/etiquetas/${editando.etiqueta.numero}`, 'PUT', { pedido: editando.pedido });
      setEditando(null);
      cargar();
    } catch (error) {
      alert(error.message);
    }
  }

  async function eliminar(etiqueta) {
    if (!confirm(`¿Eliminar la etiqueta ${etiqueta.numero}?`)) return;
    try {
      await pedir(`/api/etiquetas/${etiqueta.numero}`, 'DELETE');
      cargar();
    } catch (error) {
      alert(error.message);
    }
  }

  // Al editar se elige otro pedido; cliente y producto vienen del pedido elegido
  const pedidoElegido = editando && pedidos.find((p) => p.numero === Number(editando.pedido));

  return (
    <>
      <Tabla
        columnas={columnas}
        filas={etiquetas}
        acciones={(e) => (
          <>
            <button className="icono" title="Imprimir" onClick={() => reimprimir(e)}>🖨️</button>
            <button className="icono" title="Editar" onClick={() => setEditando({ etiqueta: e, pedido: e.pedido })}>✏️</button>
            <button className="icono" title="Ver" onClick={() => ver(e)}>👁️</button>
            {permitirEliminar && <button className="icono" title="Eliminar" onClick={() => eliminar(e)}>🗑️</button>}
          </>
        )}
      />

      {viendo && (
        <Modal titulo={`Etiqueta ${viendo.etiqueta.numero}`} alCerrar={() => setViendo(null)}>
          <iframe className="pdf" src={viendo.pdf + '#toolbar=0&navpanes=0&view=Fit'} title="Etiqueta" />
          <h4>Historial</h4>
          <ul className="historial">
            {viendo.historial.map((h) => (
              <li key={h._id}>
                {formatoFecha(h.fecha)} — <b>{h.accion}</b> por {h.empleadoNombre} {h.detalle && `(${h.detalle})`}
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {editando && (
        <Modal titulo={`Editar etiqueta ${editando.etiqueta.numero}`} alCerrar={() => setEditando(null)}>
          <div className="formulario">
            <label>
              Pedido
              <select value={editando.pedido} onChange={(e) => setEditando({ ...editando, pedido: e.target.value })}>
                {pedidos.map((p) => (
                  <option key={p.numero} value={p.numero}>
                    Pedido {p.numero} — {p.cliente} — {p.producto}
                  </option>
                ))}
              </select>
            </label>
            <label>Cliente<input value={pedidoElegido?.cliente || ''} disabled /></label>
            <label>Producto<input value={pedidoElegido?.producto || ''} disabled /></label>
            <p className="nota">Si cambias el pedido, se asigna la siguiente caja libre de ese pedido.</p>
            <button className="boton" onClick={guardarEdicion}>Guardar</button>
          </div>
        </Modal>
      )}
    </>
  );
}
