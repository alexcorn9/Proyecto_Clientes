// Pantalla del administrador: agregar, editar y eliminar empleados (RF-16).
import { useEffect, useState } from 'react';
import Tabla from '../componentes/Tabla.jsx';
import Modal from '../componentes/Modal.jsx';
import { pedir } from '../api.js';

const COLUMNAS = [
  { campo: 'numero', titulo: 'Número' },
  { campo: 'nombre', titulo: 'Nombre' },
  { campo: 'apellido', titulo: 'Apellido' },
  { campo: 'turno', titulo: 'Turno' },
];

const VACIO = { numero: '', nombre: '', apellido: '', turno: 'Matutino', rol: 'operador', password: '' };

export default function Empleados() {
  const [empleados, setEmpleados] = useState([]);
  const [formulario, setFormulario] = useState(null); // datos del empleado que se agrega o edita
  const [esNuevo, setEsNuevo] = useState(true);
  const [error, setError] = useState('');

  async function cargar() {
    setEmpleados(await pedir('/api/empleados'));
  }
  useEffect(() => { cargar(); }, []);

  function abrir(empleado) {
    setError('');
    setEsNuevo(!empleado);
    setFormulario(empleado ? { ...empleado, password: '' } : VACIO);
  }

  // Cambia un campo del formulario
  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value });

  async function guardar(evento) {
    evento.preventDefault();
    try {
      if (esNuevo) await pedir('/api/empleados', 'POST', { ...formulario, numero: Number(formulario.numero) });
      else await pedir(`/api/empleados/${formulario.numero}`, 'PUT', formulario);
      setFormulario(null);
      cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function eliminar(empleado) {
    if (!confirm(`¿Eliminar a ${empleado.nombre} ${empleado.apellido}?`)) return;
    try {
      await pedir(`/api/empleados/${empleado.numero}`, 'DELETE');
      cargar();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <>
      <div className="derecha">
        <button className="boton" onClick={() => abrir(null)}>Agregar empleado</button>
      </div>
      <Tabla
        columnas={COLUMNAS}
        filas={empleados}
        acciones={(e) => (
          <>
            <button className="icono" title="Editar" onClick={() => abrir(e)}>✏️</button>
            <button className="icono" title="Eliminar" onClick={() => eliminar(e)}>🗑️</button>
          </>
        )}
      />

      {formulario && (
        <Modal titulo={esNuevo ? 'Agregar empleado' : 'Editar empleado'} alCerrar={() => setFormulario(null)}>
          <form className="formulario" onSubmit={guardar}>
            <label>Número<input type="number" min="1" value={formulario.numero} onChange={cambiar('numero')} disabled={!esNuevo} required /></label>
            <label>Nombre<input value={formulario.nombre} onChange={cambiar('nombre')} required /></label>
            <label>Apellido<input value={formulario.apellido} onChange={cambiar('apellido')} required /></label>
            <label>
              Turno
              <select value={formulario.turno} onChange={cambiar('turno')}>
                <option>Matutino</option><option>Vespertino</option><option>Nocturno</option>
              </select>
            </label>
            <label>
              Rol
              <select value={formulario.rol} onChange={cambiar('rol')}>
                <option value="operador">Operador</option>
                <option value="admin">Administrador</option>
              </select>
            </label>
            <label>
              Contraseña {!esNuevo && '(déjala vacía para no cambiarla)'}
              <input type="password" value={formulario.password} onChange={cambiar('password')} required={esNuevo} />
            </label>
            {error && <p className="error">{error}</p>}
            <button className="boton">Guardar</button>
          </form>
        </Modal>
      )}
    </>
  );
}
