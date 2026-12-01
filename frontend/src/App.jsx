// Componente principal: decide si mostrar el login o el sistema,
// y qué pantalla mostrar según el menú y el rol (RF-02, RF-03).
import { useState } from 'react';
import Login from './paginas/Login.jsx';
import GenerarEtiqueta from './paginas/GenerarEtiqueta.jsx';
import Reimpresiones from './paginas/Reimpresiones.jsx';
import Pedidos from './paginas/Pedidos.jsx';
import Empleados from './paginas/Empleados.jsx';
import Etiquetas from './paginas/Etiquetas.jsx';

// Menú de cada rol: { título del menú: componente de la pantalla }
const MENUS = {
  operador: { 'Generar etiqueta': GenerarEtiqueta, Reimpresiones: Reimpresiones },
  admin: { Pedidos: Pedidos, Empleados: Empleados, Etiquetas: Etiquetas },
};

export default function App() {
  // El usuario se guarda en localStorage para no perder la sesión al recargar
  const [usuario, setUsuario] = useState(JSON.parse(localStorage.getItem('usuario') || 'null'));
  const [pagina, setPagina] = useState(null);

  if (!usuario) return <Login alEntrar={setUsuario} />;

  const menu = MENUS[usuario.rol];
  const titulos = Object.keys(menu);
  const actual = pagina || titulos[0];
  const Pantalla = menu[actual];

  function cerrarSesion() {
    localStorage.clear();
    setUsuario(null);
    setPagina(null);
  }

  return (
    <div className="app">
      <header className="barra">Empresa BIC control de etiquetas</header>
      <div className="cuerpo">
        <nav className="menu">
          <div className="perfil">
            <div className="avatar">👤</div>
            <div>
              <div className="perfil-nombre">{usuario.nombre}</div>
              <div className="perfil-rol">Usuario {usuario.rol === 'admin' ? 'Administrador' : 'Operador'}</div>
            </div>
          </div>
          {titulos.map((titulo) => (
            <button key={titulo} className={titulo === actual ? 'activo' : ''} onClick={() => setPagina(titulo)}>
              {titulo}
            </button>
          ))}
          <button className="salir" onClick={cerrarSesion}>Cerrar sesión</button>
        </nav>
        <main className="contenido">
          <h2 className="titulo-pagina">{actual.toUpperCase()}</h2>
          <Pantalla usuario={usuario} />
        </main>
      </div>
    </div>
  );
}
