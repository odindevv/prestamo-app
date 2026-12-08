import { buscarPrestamoParaModificar, consultarPrestamos, guardarCambios } from '../datos/prestamos.js'
import { consultarRecibos, insertarRecibo } from '../datos/recibos.js'
import { enTransaccion, pool } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'
import { distribuirPago } from '../logica/pagos.js'

export function listarRecibos() {
  return consultarRecibos(pool, 'ORDER BY r.id')
}

export async function simularPago(prestamoId, pago) {
  const [prestamo] = await consultarPrestamos(pool, 'WHERE p.id = $1', [prestamoId])
  if (!prestamo) throw new ErrorDeSolicitud('El préstamo indicado no existe.', 404)
  return distribuirPago(prestamo, pago)
}

export function aplicarPago(prestamoId, pago) {
  return enTransaccion(async (conexion) => {
    const prestamo = await buscarPrestamoParaModificar(conexion, prestamoId)
    const resultado = distribuirPago(prestamo, pago)
    await guardarCambios(conexion, prestamo)

    const reciboId = await insertarRecibo(conexion, prestamo, {
      tipoPago: pago.tipo,
      montoRecibido: pago.monto,
      formato: pago.formato,
      totales: resultado.totales,
      detalle: resultado.detalle,
      balancePosterior: resultado.balancePosterior,
    })

    const [recibo] = await consultarRecibos(conexion, 'WHERE r.id = $1', [reciboId])
    return recibo
  })
}
