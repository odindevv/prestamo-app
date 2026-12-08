import { aplicarMascara } from '../lib/documentos'

export function Campo({ etiqueta, error, ayuda, ancho = 1, requerido, children }) {
  return (
    <label className={`campo ancho-${ancho} ${error ? 'campo-invalido' : ''}`}>
      <span className="campo-etiqueta">
        {etiqueta}
        {requerido && <span className="asterisco"> *</span>}
      </span>
      {children}
      {error && <span className="campo-error">{error}</span>}
      {!error && ayuda && <span className="campo-ayuda">{ayuda}</span>}
    </label>
  )
}

export function CampoTexto({
  etiqueta,
  valor,
  onCambiar,
  error,
  ayuda,
  ancho,
  requerido,
  mascara,
  tipo = 'text',
  ...resto
}) {
  function alEscribir(evento) {
    const texto = evento.target.value
    onCambiar(mascara ? aplicarMascara(texto, mascara) : texto)
  }

  return (
    <Campo etiqueta={etiqueta} error={error} ayuda={ayuda} ancho={ancho} requerido={requerido}>
      <input type={tipo} value={valor ?? ''} placeholder={mascara} onChange={alEscribir} {...resto} />
    </Campo>
  )
}

export function CampoSelect({ etiqueta, valor, onCambiar, opciones, error, ayuda, ancho, requerido, ...resto }) {
  return (
    <Campo etiqueta={etiqueta} error={error} ayuda={ayuda} ancho={ancho} requerido={requerido}>
      <select value={valor} onChange={(evento) => onCambiar(evento.target.value)} {...resto}>
        {opciones.map((opcion) => {
          const valorOpcion = opcion.valor ?? opcion
          const texto = opcion.texto ?? opcion
          return (
            <option key={valorOpcion} value={valorOpcion}>
              {texto}
            </option>
          )
        })}
      </select>
    </Campo>
  )
}
