import { Router } from 'express'
import { ErrorDeSolicitud } from '../errores.js'
import { MODOS_DE_ABONO, TIPOS_PAGO } from '../logica/pagos.js'
import { aplicarPago, simularPago } from '../servicios/pagos.js'
import { abrirPrestamo, listarPrestamos } from '../servicios/prestamos.js'
import { leerPrestamo } from '../validaciones/prestamo.js'

const FORMATOS = ['POS80', 'A4']
const rutas = Router()

function leerPago(solicitud) {
  const datos = solicitud.body ?? {}
  const monto = Number(datos.monto)

  if (!TIPOS_PAGO.includes(datos.tipo)) throw new ErrorDeSolicitud('El tipo de pago no es válido.')
  if (!Number.isFinite(monto) || monto <= 0) throw new ErrorDeSolicitud('El monto debe ser mayor que cero.')

  return {
    tipo: datos.tipo,
    monto: Math.round(monto * 100) / 100,
    modo: MODOS_DE_ABONO.includes(datos.modo) ? datos.modo : 'cuota',
    formato: FORMATOS.includes(datos.formato) ? datos.formato : 'POS80',
  }
}

rutas.get('/', async (solicitud, respuesta) => {
  respuesta.json(await listarPrestamos())
})

rutas.post('/', async (solicitud, respuesta) => {
  const parametros = leerPrestamo(solicitud.body)
  const prestamo = await abrirPrestamo(Number(solicitud.body.clienteId), parametros)
  respuesta.status(201).json(prestamo)
})

rutas.post('/:id/pagos/simular', async (solicitud, respuesta) => {
  respuesta.json(await simularPago(Number(solicitud.params.id), leerPago(solicitud)))
})

rutas.post('/:id/pagos', async (solicitud, respuesta) => {
  const recibo = await aplicarPago(Number(solicitud.params.id), leerPago(solicitud))
  respuesta.status(201).json(recibo)
})

export default rutas
