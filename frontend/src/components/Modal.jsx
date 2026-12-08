export default function Modal({ titulo, onCerrar, children, pie, ancho = 720 }) {
  return (
    <div className="modal-fondo">
      <div className="modal" style={{ maxWidth: ancho }}>
        <div className="modal-titulo">
          <span>{titulo}</span>
          <button type="button" onClick={onCerrar} title="Cerrar">
            X
          </button>
        </div>
        <div className="modal-cuerpo">{children}</div>
        {pie && <div className="modal-pie">{pie}</div>}
      </div>
    </div>
  )
}
