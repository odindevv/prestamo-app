import { USUARIO_ID } from '../config.js'
import { actualizar, insertar } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'

const CONSULTA_PRESTAMOS = `
  SELECT p.*, tp.codigo AS tipo_plazo, ta.codigo AS amortizacion
  FROM prestamos p
  JOIN tipos_plazo tp ON tp.id = p.tipo_plazo_id
  JOIN tipos_amortizacion ta ON ta.id = p.tipo_amortizacion_id`

export async function consultarPrestamos(conexion, condicion, valores = []) {
  const { rows: filas } = await conexion.query(`${CONSULTA_PRESTAMOS} ${condicion}`, valores)
  if (filas.length === 0) return []

  const ids = filas.map((fila) => fila.id)
  const { rows: cuotas } = await conexion.query(
    'SELECT * FROM prestamos_cuotas WHERE prestamo_id = ANY($1) ORDER BY prestamo_id, numero_cuota',
    [ids],
  )

  return filas.map((fila) => ({
    id: fila.id,
    numero: fila.numero,
    clienteId: fila.cliente_id,
    tipoPrestamoId: fila.tipo_prestamo_id,
    monto: fila.monto,
    plazo: fila.plazo,
    tasa: fila.tasa,
    tipoPlazo: fila.tipo_plazo,
    amortizacion: fila.amortizacion,
    incluyeSabado: fila.incluye_sabado,
    incluyeDomingo: fila.incluye_domingo,
    tipoMora: fila.tipo_mora,
    valorMora: fila.valor_mora,
    seguroTipo: fila.seguro_tipo,
    seguroMonto: fila.seguro_monto,
    gastoCierre: fila.gasto_cierre,
    gastoFinanciado: fila.gasto_cierre_financiado,
    desembolso: fila.desembolso,
    fechaApertura: fila.fecha_apertura,
    fechaPrimerPago: fila.fecha_primer_pago,
    capitalPendiente: fila.capital_pendiente,
    estado: fila.estado,
    cuotas: cuotas.filter((cuota) => cuota.prestamo_id === fila.id).map(cuotaDesdeFila),
  }))
}

export async function buscarPrestamoParaModificar(conexion, id) {
  const [prestamo] = await consultarPrestamos(conexion, 'WHERE p.id = $1 FOR UPDATE OF p', [id])
  if (!prestamo) throw new ErrorDeSolicitud('El préstamo indicado no existe.', 404)
  return prestamo
}

export async function insertarPrestamo(conexion, prestamo) {
  prestamo.id = await insertar(conexion, 'prestamos', {
    cliente_id: prestamo.clienteId,
    tipo_prestamo_id: prestamo.tipoPrestamoId,
    monto: prestamo.monto,
    plazo: prestamo.plazo,
    tasa: prestamo.tasa,
    tipo_plazo_id: await idPorCodigo(conexion, 'tipos_plazo', prestamo.tipoPlazo),
    tipo_amortizacion_id: await idPorCodigo(conexion, 'tipos_amortizacion', prestamo.amortizacion),
    incluye_sabado: prestamo.incluyeSabado,
    incluye_domingo: prestamo.incluyeDomingo,
    tipo_mora: prestamo.tipoMora,
    valor_mora: prestamo.valorMora,
    seguro_tipo: prestamo.seguroTipo,
    seguro_monto: prestamo.seguroMonto,
    gasto_cierre: prestamo.gastoCierre,
    gasto_cierre_financiado: prestamo.gastoFinanciado,
    desembolso: prestamo.desembolso,
    fecha_apertura: prestamo.fechaApertura,
    fecha_primer_pago: prestamo.fechaPrimerPago,
    capital_pendiente: prestamo.capitalPendiente,
    estado: prestamo.estado,
    creado_por: USUARIO_ID,
  })

  prestamo.numero = 'P-' + String(prestamo.id).padStart(5, '0')
  await actualizar(conexion, 'prestamos', prestamo.id, { numero: prestamo.numero })
  await guardarCuotas(conexion, prestamo)
}

export async function guardarCambios(conexion, prestamo) {
  await actualizar(conexion, 'prestamos', prestamo.id, {
    capital_pendiente: prestamo.capitalPendiente,
    estado: prestamo.estado,
  })

  const idsVigentes = prestamo.cuotas.filter((cuota) => cuota.id !== null).map((cuota) => cuota.id)
  await conexion.query('DELETE FROM prestamos_cuotas WHERE prestamo_id = $1 AND id <> ALL($2)', [
    prestamo.id,
    idsVigentes,
  ])

  await guardarCuotas(conexion, prestamo)
}

export async function limiteDisponible(conexion, clienteId, prestamosExcluidos = []) {
  const { rows } = await conexion.query(
    `SELECT c.limite_credito - COALESCE(SUM(p.capital_pendiente), 0) AS disponible
     FROM clientes c
     LEFT JOIN prestamos p ON p.cliente_id = c.id AND p.estado = 'Activo' AND p.id <> ALL($1)
     WHERE c.id = $2
     GROUP BY c.id`,
    [prestamosExcluidos, clienteId],
  )
  return rows[0].disponible
}

async function guardarCuotas(conexion, prestamo) {
  for (const cuota of prestamo.cuotas) {
    const campos = filaDesdeCuota(prestamo.id, cuota)

    if (cuota.id === null) {
      cuota.id = await insertar(conexion, 'prestamos_cuotas', campos)
    } else {
      await actualizar(conexion, 'prestamos_cuotas', cuota.id, campos)
    }
  }
}

async function idPorCodigo(conexion, tabla, codigo) {
  const { rows } = await conexion.query(`SELECT id FROM ${tabla} WHERE codigo = $1`, [codigo])
  return rows[0].id
}

function cuotaDesdeFila(fila) {
  return {
    id: fila.id,
    numero: fila.numero_cuota,
    fecha: fila.fecha_pago,
    capital: fila.capital,
    interes: fila.interes,
    seguro: fila.seguro,
    gasto: fila.gasto_cierre,
    mora: fila.mora_acumulada,
    valorCuota: fila.valor_cuota,
    balance: fila.balance,
    pagado: {
      seguro: fila.seguro_pagado,
      mora: fila.mora_pagada,
      gasto: fila.gasto_cierre_pagado,
      interes: fila.interes_pagado,
      capital: fila.capital_pagado,
    },
    estado: fila.estado,
  }
}

function filaDesdeCuota(prestamoId, cuota) {
  return {
    prestamo_id: prestamoId,
    numero_cuota: cuota.numero,
    fecha_pago: cuota.fecha,
    capital: cuota.capital,
    interes: cuota.interes,
    seguro: cuota.seguro,
    gasto_cierre: cuota.gasto,
    mora_acumulada: cuota.mora,
    valor_cuota: cuota.valorCuota,
    balance: cuota.balance,
    seguro_pagado: cuota.pagado.seguro,
    mora_pagada: cuota.pagado.mora,
    gasto_cierre_pagado: cuota.pagado.gasto,
    interes_pagado: cuota.pagado.interes,
    capital_pagado: cuota.pagado.capital,
    estado: cuota.estado,
  }
}
