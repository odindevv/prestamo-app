export function BarraDeAcciones({ titulo, children }) {
  return (
    <div className="barra-acciones">
      <h1>{titulo}</h1>
      <div className="botones">{children}</div>
    </div>
  )
}

export function Grupo({ titulo, children }) {
  return (
    <fieldset className="grupo">
      <legend>{titulo}</legend>
      {children}
    </fieldset>
  )
}

export function Estado({ valor }) {
  return <span className={`estado estado-${valor.toLowerCase()}`}>{valor}</span>
}

export function Dato({ etiqueta, valor, resaltado }) {
  return (
    <div className={`dato ${resaltado ? 'dato-' + resaltado : ''}`}>
      <span>{etiqueta}</span>
      <b>{valor}</b>
    </div>
  )
}

export function Pestanas({ opciones, activa, onCambiar }) {
  return (
    <div className="pestanas">
      {opciones.map((opcion) => (
        <button
          key={opcion.id}
          type="button"
          className={opcion.id === activa ? 'pestana-activa' : ''}
          onClick={() => onCambiar(opcion.id)}
        >
          {opcion.nombre}
          {opcion.errores > 0 && <span className="pestana-errores">{opcion.errores}</span>}
        </button>
      ))}
    </div>
  )
}
