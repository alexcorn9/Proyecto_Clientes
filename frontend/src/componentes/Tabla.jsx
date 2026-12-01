// Tabla reutilizable con filtro (columna, operador, valor), orden por columna y paginación (RF-20).
//
// Uso:
//   <Tabla
//     columnas={[{ campo: 'pedido', titulo: 'Pedido' }, ...]}
//     filas={arregloDeObjetos}
//     acciones={(fila) => <button>...</button>}   // opcional
//   />
// Cada columna puede traer "mostrar: (fila) => ..." para cambiar cómo se ve el valor.
import { useState } from 'react';

// Operadores del filtro: cada uno recibe el valor de la celda y el texto escrito
const OPERADORES = {
  contiene: (celda, texto) => celda.includes(texto),
  'es igual a': (celda, texto) => celda === texto,
  'empieza con': (celda, texto) => celda.startsWith(texto),
  'mayor que': (celda, texto) => Number(celda) > Number(texto),
  'menor que': (celda, texto) => Number(celda) < Number(texto),
};

export default function Tabla({ columnas, filas, acciones }) {
  const [columnaFiltro, setColumnaFiltro] = useState(columnas[0].campo);
  const [operador, setOperador] = useState('contiene');
  const [valor, setValor] = useState('');
  const [orden, setOrden] = useState({ campo: null, asc: true });
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(5);

  // 1) Filtrar
  let resultado = filas;
  if (valor !== '') {
    const comparar = OPERADORES[operador];
    resultado = resultado.filter((fila) =>
      comparar(String(fila[columnaFiltro] ?? '').toLowerCase(), valor.toLowerCase())
    );
  }

  // 2) Ordenar
  if (orden.campo) {
    resultado = [...resultado].sort((a, b) => {
      const x = a[orden.campo];
      const y = b[orden.campo];
      const comparacion = typeof x === 'number' ? x - y : String(x).localeCompare(String(y));
      return orden.asc ? comparacion : -comparacion;
    });
  }

  // 3) Paginar
  const total = resultado.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas - 1);
  const visibles = resultado.slice(paginaActual * porPagina, (paginaActual + 1) * porPagina);

  function ordenarPor(campo) {
    setOrden({ campo, asc: orden.campo === campo ? !orden.asc : true });
  }

  return (
    <div className="tabla-contenedor">
      <div className="filtros">
        <label>
          Columna
          <select value={columnaFiltro} onChange={(e) => setColumnaFiltro(e.target.value)}>
            {columnas.map((c) => <option key={c.campo} value={c.campo}>{c.titulo}</option>)}
          </select>
        </label>
        <label>
          Operador
          <select value={operador} onChange={(e) => setOperador(e.target.value)}>
            {Object.keys(OPERADORES).map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label>
          Valor
          <input value={valor} placeholder="Filtrar..." onChange={(e) => { setValor(e.target.value); setPagina(0); }} />
        </label>
      </div>

      <table className="tabla">
        <thead>
          <tr>
            {columnas.map((c) => (
              <th key={c.campo} onClick={() => ordenarPor(c.campo)}>
                {orden.campo === c.campo ? (orden.asc ? '↑ ' : '↓ ') : '↕ '}
                {c.titulo}
              </th>
            ))}
            {acciones && <th>Acción</th>}
          </tr>
        </thead>
        <tbody>
          {visibles.map((fila, i) => (
            <tr key={fila._id || i}>
              {columnas.map((c) => <td key={c.campo}>{c.mostrar ? c.mostrar(fila) : fila[c.campo]}</td>)}
              {acciones && <td className="acciones">{acciones(fila)}</td>}
            </tr>
          ))}
          {visibles.length === 0 && (
            <tr><td colSpan={columnas.length + 1} className="vacio">Sin registros</td></tr>
          )}
        </tbody>
      </table>

      <div className="paginacion">
        Filas por página:
        <select value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(0); }}>
          {[5, 10, 25, 50].map((n) => <option key={n}>{n}</option>)}
        </select>
        <span>
          {total === 0 ? 0 : paginaActual * porPagina + 1}–{Math.min((paginaActual + 1) * porPagina, total)} de {total}
        </span>
        <button disabled={paginaActual === 0} onClick={() => setPagina(paginaActual - 1)}>‹</button>
        <button disabled={paginaActual >= totalPaginas - 1} onClick={() => setPagina(paginaActual + 1)}>›</button>
      </div>
    </div>
  );
}
