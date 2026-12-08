import { pedir } from './http'
import { cargarRecibos } from './pagos'
import { cargarPrestamos } from './prestamos'

export const MAXIMO_A_RENOVAR = 3

export const BASES_DE_SALDO = [
  { id: 'capital', nombre: 'Capital pendiente' },
  { id: 'fecha', nombre: 'Balance a la fecha' },
  { id: 'general', nombre: 'Balance general' },
]

export async function procesarRenovacion(clienteId, seleccion, parametros) {
  const renovacion = await pedir('POST', '/renovaciones', { clienteId, seleccion, parametros })
  await cargarPrestamos()
  await cargarRecibos()
  return renovacion
}
