import { Router } from 'express'
import { ErrorDeSolicitud } from '../errores.js'
import { BASES_DE_SALDO } from '../logica/prestamos.js'
import { MAXIMO_A_RENOVAR, procesarRenovacion } from '../servicios/renovaciones.js'
import { leerPrestamo } from '../validaciones/prestamo.js'

const rutas = Router()

function leerSeleccion(datos) {
  const seleccion = Array.isArray(datos) ? datos : []
  if (seleccion.length === 0 || seleccion.length > MAXIMO_A_RENOVAR) {
    throw new ErrorDeSolicitud(`Seleccione entre uno y ${MAXIMO_A_RENOVAR} préstamos para renovar.`)
  }

  const ids = seleccion.map((elegido) => Number(elegido.prestamoId))
  const hayRepetidos = new Set(ids).size !== ids.length
  const basesValidas = seleccion.every((elegido) => BASES_DE_SALDO.includes(elegido.base))
  if (hayRepetidos || !basesValidas) throw new ErrorDeSolicitud('La selección de préstamos no es válida.')

  return seleccion.map((elegido) => ({ prestamoId: Number(elegido.prestamoId), base: elegido.base }))
}

rutas.post('/', async (solicitud, respuesta) => {
  const datos = solicitud.body ?? {}
  const seleccion = leerSeleccion(datos.seleccion)
  const parametros = leerPrestamo(datos.parametros)

  const renovacion = await procesarRenovacion(Number(datos.clienteId), seleccion, parametros)
  respuesta.status(201).json(renovacion)
})

export default rutas
