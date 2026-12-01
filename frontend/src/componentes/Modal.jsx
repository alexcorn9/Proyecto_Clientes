// Ventana emergente sencilla
export default function Modal({ titulo, alCerrar, children }) {
  return (
    <div className="modal-fondo" onClick={alCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-encabezado">
          <h3>{titulo}</h3>
          <button className="icono" onClick={alCerrar}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
