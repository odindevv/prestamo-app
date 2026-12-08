export class ErrorDeSolicitud extends Error {
  constructor(mensaje, codigo = 400, errores = null) {
    super(mensaje)
    this.codigo = codigo
    this.errores = errores
  }
}

export function manejarErrores(error, solicitud, respuesta, siguiente) {
  if (error instanceof ErrorDeSolicitud) {
    respuesta.status(error.codigo).json({ mensaje: error.message, errores: error.errores })
    return
  }

  if (error.type === 'entity.parse.failed') {
    respuesta.status(400).json({ mensaje: 'El cuerpo de la solicitud no es un JSON válido.' })
    return
  }

  console.error(`${solicitud.method} ${solicitud.originalUrl}: ${error.code ?? error.name}`)
  respuesta.status(500).json({ mensaje: 'Ocurrió un error en el servidor.' })
}
