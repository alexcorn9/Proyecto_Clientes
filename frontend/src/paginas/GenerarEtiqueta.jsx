// Pantalla del operador para generar e imprimir la etiqueta de una caja (RF-04 a RF-08).
import { useEffect, useState } from 'react';
import { pedir, pedirArchivo, imprimirPdf } from '../api.js';

export default function GenerarEtiqueta() {
  const [pedidos, setPedidos] = useState([]);
  const [cliente, setCliente] = useState('');
  const [numeroPedido, setNumeroPedido] = useState('');
  const [siguiente, setSiguiente] = useState(null); // { caja, piezas, producto, ... }
  const [vistaPrevia, setVistaPrevia] = useState(null); // URL del PDF
  const [mensaje, setMensaje] = useState('');

  // Solo se muestran pedidos que todavía necesitan etiquetas
  async function cargarPedidos() {
    const todos = await pedir('/api/pedidos');
    setPedidos(todos.filter((p) => p.estatus !== 'terminado'));
  }
  useEffect(() => { cargarPedidos(); }, []);

  // Cada vez que cambia el pedido, pedimos la caja/piezas automáticas y la vista previa en PDF
  async function cargarSiguiente(numero) {
    setSiguiente(null);
    setVistaPrevia(null);
    if (!numero) return;
    try {
      setSiguiente(await pedir(`/api/etiquetas/siguiente?pedido=${numero}`));
      setVistaPrevia(await pedirArchivo(`/api/etiquetas/vista-previa?pedido=${numero}`));
    } catch (error) {
      setMensaje(error.message);
    }
  }
  useEffect(() => { cargarSiguiente(numeroPedido); }, [numeroPedido]);

  // Listas filtradas (RF-08): clientes únicos -> pedidos del cliente -> producto del pedido
  const clientes = [...new Set(pedidos.map((p) => p.cliente))];
  const pedidosDelCliente = pedidos.filter((p) => p.cliente === cliente);
  const pedido = pedidos.find((p) => p.numero === Number(numeroPedido));

  // Un solo botón: guarda la etiqueta y abre la impresión (RF-07)
  async function guardarEImprimir() {
    setMensaje('');
    try {
      const etiqueta = await pedir('/api/etiquetas', 'POST', { pedido: Number(numeroPedido) });
      await imprimirPdf(`/api/etiquetas/${etiqueta.numero}/pdf`);
      setMensaje(`Etiqueta ${etiqueta.numero} guardada (caja ${etiqueta.caja}).`);
      await cargarPedidos();
      cargarSiguiente(numeroPedido); // prepara la siguiente caja
    } catch (error) {
      setMensaje(error.message);
    }
  }

  return (
    <div className="generar">
      <div className="tarjeta">
        <h3>Genera etiqueta</h3>
        <p className="nota">Llenar los datos de la etiqueta</p>
        <div className="formulario">
          <label>
            Cliente
            <select value={cliente} onChange={(e) => { setCliente(e.target.value); setNumeroPedido(''); }}>
              <option value="">Selecciona un cliente</option>
              {clientes.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>
            Pedido
            <select value={numeroPedido} onChange={(e) => setNumeroPedido(e.target.value)} disabled={!cliente}>
              <option value="">Selecciona un pedido</option>
              {pedidosDelCliente.map((p) => (
                <option key={p.numero} value={p.numero}>Pedido {p.numero} ({p.porcentaje}%)</option>
              ))}
            </select>
          </label>
          <label>
            Producto
            <select value={pedido?.producto || ''} disabled={!pedido} onChange={() => {}}>
              {pedido ? <option>{pedido.producto}</option> : <option value="">—</option>}
            </select>
          </label>
          <label>Caja<input value={siguiente?.caja ?? ''} disabled /></label>
          <label>Piezas<input value={siguiente?.piezas ?? ''} disabled /></label>
        </div>
        {pedido && <p className="nota">Avance del pedido: {pedido.cajasGeneradas} de {pedido.cajasTotales} cajas</p>}
        <button className="boton" disabled={!siguiente} onClick={guardarEImprimir}>Guardar e imprimir</button>
        {mensaje && <p className="mensaje">{mensaje}</p>}
      </div>

      <div className="tarjeta">
        <h3>Vista previa</h3>
        {vistaPrevia
          ? <iframe className="pdf" src={vistaPrevia + '#toolbar=0&navpanes=0&view=Fit'} title="Vista previa" />
          : <p className="nota">Elige un cliente y un pedido para ver la etiqueta.</p>}
      </div>
    </div>
  );
}
