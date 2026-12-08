import { buscarPrestamoParaModificar, guardarCambios, insertarPrestamo, limiteDisponible } from '../datos/prestamos.js'
import { insertarRecibo } from '../datos/recibos.js'
import { insertarRenovacion } from '../datos/renovaciones.js'
import { enTransaccion } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'
import { redondear, sumar } from '../logica/formato.js'
import { actualizarEstados, crearPrestamo, desgloseDeSaldo, saldo } from '../logica/prestamos.js'
import { exigirClienteActivo, exigirTipoPrestamoActivo } from './prestamos.js'

export const MAXIMO_A_RENOVAR = 3

export function procesarRenovacion(clienteId, seleccion, parametros) {
  return enTransaccion(async (conexion) => {
    await exigirClienteActivo(conexion, clienteId)
    await exigirTipoPrestamoActivo(conexion, parametros.tipoPrestamoId)

    const anteriores = []
    for (const elegido of seleccion) {
      const prestamo = await buscarPrestamoParaModificar(conexion, elegido.prestamoId)
      if (prestamo.clienteId !== clienteId || prestamo.estado !== 'Activo') {
        throw new ErrorDeSolicitud(`El préstamo ${prestamo.numero} no se puede renovar.`)
      }
      actualizarEstados(prestamo)
      anteriores.push({ prestamo, base: elegido.base })
    }

    const totalCancelado = sumar(anteriores, ({ prestamo, base }) => saldo(prestamo, base))
    if (parametros.monto < totalCancelado) {
      throw new ErrorDeSolicitud('El monto del nuevo préstamo no puede ser menor a los saldos a cancelar.')
    }

    const idsAnteriores = anteriores.map(({ prestamo }) => prestamo.id)
    const disponible = await limiteDisponible(conexion, clienteId, idsAnteriores)
    if (parametros.monto > disponible) {
      throw new ErrorDeSolicitud('El monto supera el límite de crédito disponible del cliente.')
    }

    const detalle = []
    for (const { prestamo, base } of anteriores) {
      detalle.push(await cancelarPrestamo(conexion, prestamo, base))
    }

    const prestamoNuevo = crearPrestamo(clienteId, parametros)
    await insertarPrestamo(conexion, prestamoNuevo)

    const renovacion = {
      clienteId,
      prestamoNuevoId: prestamoNuevo.id,
      totalSaldoCancelado: totalCancelado,
      desembolsoFinal: redondear(prestamoNuevo.desembolso - totalCancelado),
      detalle,
    }
    renovacion.id = await insertarRenovacion(conexion, renovacion)

    return { ...renovacion, numeroPrestamoNuevo: prestamoNuevo.numero }
  })
}

async function cancelarPrestamo(conexion, prestamo, base) {
  const montoCancelado = saldo(prestamo, base)
  const descuento = redondear(saldo(prestamo, 'general') - montoCancelado)
  const totales = desgloseDeSaldo(prestamo, base)

  for (const cuota of prestamo.cuotas) {
    cuota.estado = 'Pagada'
  }
  prestamo.capitalPendiente = 0
  prestamo.estado = 'Renovado'
  await guardarCambios(conexion, prestamo)

  const reciboId = await insertarRecibo(conexion, prestamo, {
    tipoPago: 'renovacion',
    montoRecibido: montoCancelado,
    totales,
    detalle: [],
    descuento,
    balancePosterior: 0,
  })

  return { prestamoAnteriorId: prestamo.id, baseSaldo: base, montoCancelado, descuento, reciboId }
}
