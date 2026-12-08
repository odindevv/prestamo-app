import { redondear, sumar } from '../lib/formato'
import { buscarPersona } from './clientes'
import { db, notificarCambio } from './db'
import { pedir } from './http'

export function buscarPrestamo(id) {
  return db.prestamos.find((prestamo) => prestamo.id === id)
}

export async function cargarPrestamos() {
  db.prestamos = await pedir('GET', '/prestamos')
  notificarCambio()
}

export async function crearPrestamo(clienteId, parametros) {
  const prestamo = await pedir('POST', '/prestamos', { clienteId, ...parametros })
  await cargarPrestamos()
  return prestamo
}

export function limiteDisponible(clienteId, prestamosExcluidos = []) {
  const cliente = buscarPersona(clienteId)
  if (!cliente) return 0

  const activos = db.prestamos.filter(
    (prestamo) =>
      prestamo.clienteId === clienteId && prestamo.estado === 'Activo' && !prestamosExcluidos.includes(prestamo.id),
  )
  return redondear(cliente.limiteCredito - sumar(activos, (prestamo) => prestamo.capitalPendiente))
}
