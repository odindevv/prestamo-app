import { db, notificarCambio } from './db'
import { pedir } from './http'

export async function cargarTiposPrestamo() {
  db.tiposPrestamo = await pedir('GET', '/tipos-prestamo')
  notificarCambio()
}

export async function guardarTipoPrestamo(tipo) {
  const esNuevo = tipo.id === null
  const guardado = esNuevo
    ? await pedir('POST', '/tipos-prestamo', tipo)
    : await pedir('PUT', `/tipos-prestamo/${tipo.id}`, tipo)

  await cargarTiposPrestamo()
  return guardado
}
