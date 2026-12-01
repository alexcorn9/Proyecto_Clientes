// Pantalla de inicio de sesión (RF-01)
import { useState } from 'react';
import { API } from '../api.js';

export default function Login({ alEntrar }) {
  const [numero, setNumero] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function entrar(evento) {
    evento.preventDefault(); // evita que el formulario recargue la página
    setError('');
    const respuesta = await fetch(API + '/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ numero, password }),
    }).catch(() => null);

    if (!respuesta) return setError('No se pudo conectar con el servidor');
    const datos = await respuesta.json();
    if (!respuesta.ok) return setError(datos.error);

    // Guardamos el token y el usuario para las siguientes peticiones
    localStorage.setItem('token', datos.token);
    localStorage.setItem('usuario', JSON.stringify(datos.usuario));
    alEntrar(datos.usuario);
  }

  return (
    <div className="app">
      <header className="barra">Empresa BIC control de etiquetas</header>
      <form className="login" onSubmit={entrar}>
        <h2>Iniciar sesión</h2>
        <label>
          Número de empleado
          <input type="number" value={numero} onChange={(e) => setNumero(e.target.value)} required />
        </label>
        <label>
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="boton">Entrar</button>
      </form>
    </div>
  );
}
