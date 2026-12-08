import { Router } from 'express'
import { ErrorDeSolicitud } from '../errores.js'
import { enviarReciboPorCorreo } from '../servicios/correo.js'
import { listarRecibos } from '../servicios/pagos.js'
import { correoValido } from '../validaciones/documentos.js'

const rutas = Router()

rutas.get('/', async (solicitud, respuesta) => {
  respuesta.json(await listarRecibos())
})

rutas.post('/:id/enviar', async (solicitud, respuesta) => {
  const correo = String(solicitud.body?.correo ?? '').trim()
  if (!correoValido(correo)) throw new ErrorDeSolicitud('El correo no es válido.')

  await enviarReciboPorCorreo(Number(solicitud.params.id), correo)
  respuesta.json({ enviado: true })
})

export default rutas
