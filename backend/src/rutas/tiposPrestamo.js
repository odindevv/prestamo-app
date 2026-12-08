import { Router } from 'express'
import { guardarTipoPrestamo, listarTiposPrestamo } from '../datos/tiposPrestamo.js'
import { ErrorDeSolicitud } from '../errores.js'

const ESTADOS = ['Activo', 'Inactivo']
const rutas = Router()

function leerTipo(solicitud) {
  const datos = solicitud.body ?? {}
  const nombre = String(datos.nombre ?? '').trim()

  if (nombre.length < 3) throw new ErrorDeSolicitud('El nombre debe tener al menos 3 letras.')
  if (!ESTADOS.includes(datos.estado)) throw new ErrorDeSolicitud('El estado no es válido.')

  return { nombre, descripcion: String(datos.descripcion ?? '').trim(), estado: datos.estado }
}

rutas.get('/', async (solicitud, respuesta) => {
  respuesta.json(await listarTiposPrestamo())
})

rutas.post('/', async (solicitud, respuesta) => {
  const tipo = await guardarTipoPrestamo({ ...leerTipo(solicitud), id: null })
  respuesta.status(201).json(tipo)
})

rutas.put('/:id', async (solicitud, respuesta) => {
  const tipo = await guardarTipoPrestamo({ ...leerTipo(solicitud), id: Number(solicitud.params.id) })
  respuesta.json(tipo)
})

export default rutas
