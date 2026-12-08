import { USUARIO_ID } from '../config.js'
import { insertar } from '../db.js'
import { fechaYHoraActual } from '../logica/formato.js'

export async function insertarRenovacion(conexion, renovacion) {
  const renovacionId = await insertar(conexion, 'renovaciones', {
    cliente_id: renovacion.clienteId,
    prestamo_nuevo_id: renovacion.prestamoNuevoId,
    fecha: fechaYHoraActual(),
    total_saldo_cancelado: renovacion.totalSaldoCancelado,
    desembolso_final: renovacion.desembolsoFinal,
    creado_por: USUARIO_ID,
  })

  for (const linea of renovacion.detalle) {
    await insertar(conexion, 'renovaciones_detalle', {
      renovacion_id: renovacionId,
      prestamo_anterior_id: linea.prestamoAnteriorId,
      base_saldo: linea.baseSaldo,
      monto_cancelado: linea.montoCancelado,
      descuento: linea.descuento,
      recibo_id: linea.reciboId,
    })
  }

  return renovacionId
}
