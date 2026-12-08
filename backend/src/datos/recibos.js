import { USUARIO_ID } from '../config.js'
import { actualizar, insertar } from '../db.js'
import { fechaYHoraActual } from '../logica/formato.js'

const CONSULTA_RECIBOS = `
  SELECT r.*, u.usuario
  FROM recibos_ingreso r
  JOIN usuarios u ON u.id = r.creado_por`

const CONSULTA_DETALLE = `
  SELECT d.*, c.numero_cuota
  FROM recibos_ingreso_detalle d
  LEFT JOIN prestamos_cuotas c ON c.id = d.cuota_id
  WHERE d.recibo_id = ANY($1)
  ORDER BY d.id`

export async function consultarRecibos(conexion, condicion, valores = []) {
  const { rows: filas } = await conexion.query(`${CONSULTA_RECIBOS} ${condicion}`, valores)
  if (filas.length === 0) return []

  const ids = filas.map((fila) => fila.id)
  const { rows: detalles } = await conexion.query(CONSULTA_DETALLE, [ids])

  return filas.map((fila) => ({
    id: fila.id,
    numero: fila.numero,
    prestamoId: fila.prestamo_id,
    fecha: fila.fecha,
    tipoPago: fila.tipo_pago,
    montoRecibido: fila.monto_recibido,
    totales: {
      seguro: fila.total_seguro,
      mora: fila.total_mora,
      gasto: fila.total_gasto_cierre,
      interes: fila.total_interes,
      capital: fila.total_capital,
    },
    descuento: fila.descuento,
    balancePosterior: fila.balance_posterior,
    formato: fila.formato_impreso,
    estado: fila.estado,
    usuario: fila.usuario,
    detalle: detalles
      .filter((detalle) => detalle.recibo_id === fila.id)
      .map((detalle) => ({
        cuota: detalle.numero_cuota,
        seguro: detalle.seguro_aplicado,
        mora: detalle.mora_aplicada,
        gasto: detalle.gasto_cierre_aplicado,
        interes: detalle.interes_aplicado,
        capital: detalle.capital_aplicado,
      })),
  }))
}

export async function insertarRecibo(conexion, prestamo, recibo) {
  const reciboId = await insertar(conexion, 'recibos_ingreso', {
    prestamo_id: prestamo.id,
    fecha: fechaYHoraActual(),
    tipo_pago: recibo.tipoPago,
    monto_recibido: recibo.montoRecibido,
    total_seguro: recibo.totales.seguro,
    total_mora: recibo.totales.mora,
    total_gasto_cierre: recibo.totales.gasto,
    total_interes: recibo.totales.interes,
    total_capital: recibo.totales.capital,
    descuento: recibo.descuento ?? 0,
    balance_posterior: recibo.balancePosterior,
    formato_impreso: recibo.formato ?? 'POS80',
    creado_por: USUARIO_ID,
  })

  const numero = 'R-' + String(reciboId).padStart(5, '0')
  await actualizar(conexion, 'recibos_ingreso', reciboId, { numero })

  for (const linea of recibo.detalle) {
    const cuota = prestamo.cuotas.find((candidata) => candidata.numero === linea.cuota)
    await insertar(conexion, 'recibos_ingreso_detalle', {
      recibo_id: reciboId,
      cuota_id: cuota ? cuota.id : null,
      seguro_aplicado: linea.seguro,
      mora_aplicada: linea.mora,
      gasto_cierre_aplicado: linea.gasto,
      interes_aplicado: linea.interes,
      capital_aplicado: linea.capital,
    })
  }

  return reciboId
}
