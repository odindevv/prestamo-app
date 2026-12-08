import { db, notificarCambio } from './db'
import { pedir } from './http'
import { cargarPrestamos } from './prestamos'

export const TIPOS_PAGO = {
  normal: 'Pago normal',
  abono_capital: 'Abono a capital',
  solo_mora: 'Gestión de mora',
  renovacion: 'Saldo por renovación',
}

export async function cargarRecibos() {
  db.recibos = await pedir('GET', '/recibos')
  notificarCambio()
}

export function simularPago(prestamoId, pago) {
  return pedir('POST', `/prestamos/${prestamoId}/pagos/simular`, pago)
}

export async function aplicarPago(prestamoId, pago) {
  const recibo = await pedir('POST', `/prestamos/${prestamoId}/pagos`, pago)
  await cargarPrestamos()
  await cargarRecibos()
  return recibo
}

export function enviarRecibo(reciboId, correo) {
  return pedir('POST', `/recibos/${reciboId}/enviar`, { correo })
}
