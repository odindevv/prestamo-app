import { calcularTabla, repartirEnPartesIguales, sumarPeriodos, tasaDelPeriodo } from './amortizacion.js'
import { hoy, redondear, sumar } from './formato.js'

export const CONCEPTOS = ['seguro', 'mora', 'gasto', 'interes', 'capital']
export const BASES_DE_SALDO = ['capital', 'fecha', 'general']

export function conceptosEnCero() {
  return { seguro: 0, mora: 0, gasto: 0, interes: 0, capital: 0 }
}

export function pendiente(cuota, concepto) {
  return redondear(cuota[concepto] - cuota.pagado[concepto])
}

export function pendienteCuota(cuota) {
  return sumar(CONCEPTOS, (concepto) => pendiente(cuota, concepto))
}

export function moraPendiente(prestamo) {
  return sumar(prestamo.cuotas, (cuota) => pendiente(cuota, 'mora'))
}

export function desgloseDeSaldo(prestamo, base) {
  const desglose = { ...conceptosEnCero(), capital: prestamo.capitalPendiente }
  if (base === 'capital') return desglose

  const cuotas = base === 'general' ? prestamo.cuotas : prestamo.cuotas.filter((cuota) => cuota.fecha <= hoy())
  for (const concepto of ['seguro', 'mora', 'gasto', 'interes']) {
    desglose[concepto] = sumar(cuotas, (cuota) => pendiente(cuota, concepto))
  }
  return desglose
}

export function saldo(prestamo, base) {
  const desglose = desgloseDeSaldo(prestamo, base)
  return sumar(CONCEPTOS, (concepto) => desglose[concepto])
}

function crearCuota(fila) {
  return {
    id: null,
    numero: fila.numero,
    fecha: fila.fecha,
    capital: fila.capital,
    interes: fila.interes,
    seguro: fila.seguro,
    gasto: fila.gasto,
    mora: 0,
    valorCuota: fila.valorCuota,
    balance: fila.balance,
    pagado: conceptosEnCero(),
    estado: 'Pendiente',
  }
}

export function crearPrestamo(clienteId, parametros) {
  const tabla = calcularTabla(parametros)
  const filas = parametros.amortizacion === 'fijo' ? [tabla.cuotas[0]] : tabla.cuotas

  return {
    ...parametros,
    id: null,
    numero: null,
    clienteId,
    desembolso: tabla.desembolso,
    capitalPendiente: parametros.monto,
    estado: 'Activo',
    cuotas: filas.map(crearCuota),
  }
}

export function agregarCuotaDeSaldoFijo(prestamo) {
  const capitalRestante = prestamo.capitalPendiente
  const numeroCuota = prestamo.cuotas.length + 1
  const esUltima = numeroCuota >= prestamo.plazo
  const capital = esUltima ? capitalRestante : Math.min(redondear(prestamo.monto / prestamo.plazo), capitalRestante)
  const interes = redondear(capitalRestante * tasaDelPeriodo(prestamo.tasa, prestamo.tipoPlazo))
  const posicion = Math.min(numeroCuota, prestamo.plazo) - 1

  const seguro =
    prestamo.seguroTipo === 'fijo'
      ? prestamo.seguroMonto
      : repartirEnPartesIguales(prestamo.seguroMonto, prestamo.plazo)[posicion]
  const gasto = prestamo.gastoFinanciado ? repartirEnPartesIguales(prestamo.gastoCierre, prestamo.plazo)[posicion] : 0

  const cuota = crearCuota({
    numero: numeroCuota,
    capital,
    interes,
    seguro,
    gasto,
    valorCuota: redondear(capital + interes + seguro + gasto),
    balance: redondear(capitalRestante - capital),
    fecha: sumarPeriodos(prestamo.fechaPrimerPago, prestamo.tipoPlazo, numeroCuota - 1, prestamo),
  })
  prestamo.cuotas.push(cuota)
}

function cobrarMoraSiVencio(prestamo, cuota) {
  const estaVencida = cuota.fecha < hoy() && pendienteCuota(cuota) > 0
  if (!estaVencida || cuota.mora > 0) return

  cuota.mora =
    prestamo.tipoMora === 'porcentaje' ? redondear((cuota.valorCuota * prestamo.valorMora) / 100) : prestamo.valorMora
}

function estadoDeCuota(cuota) {
  const totalPagado = sumar(CONCEPTOS, (concepto) => cuota.pagado[concepto])

  if (pendienteCuota(cuota) <= 0) return 'Pagada'
  if (cuota.fecha < hoy()) return 'Vencida'
  if (totalPagado > 0) return 'Parcial'
  return 'Pendiente'
}

export function actualizarEstados(prestamo) {
  if (prestamo.estado !== 'Activo') return

  for (const cuota of prestamo.cuotas) {
    cobrarMoraSiVencio(prestamo, cuota)
    cuota.estado = estadoDeCuota(cuota)
  }

  const todasPagadas = prestamo.cuotas.every((cuota) => cuota.estado === 'Pagada')
  const quedaCapital = prestamo.capitalPendiente > 0

  if (todasPagadas && !quedaCapital) {
    prestamo.estado = 'Saldado'
  } else if (todasPagadas && prestamo.amortizacion === 'fijo') {
    agregarCuotaDeSaldoFijo(prestamo)
  }
}

export function presentarPrestamo(prestamo) {
  const estaActivo = prestamo.estado === 'Activo'

  return {
    ...prestamo,
    capitalPendiente: estaActivo ? prestamo.capitalPendiente : 0,
    moraPendiente: estaActivo ? moraPendiente(prestamo) : 0,
    saldos: {
      capital: estaActivo ? saldo(prestamo, 'capital') : 0,
      fecha: estaActivo ? saldo(prestamo, 'fecha') : 0,
      general: estaActivo ? saldo(prestamo, 'general') : 0,
    },
    cuotas: prestamo.cuotas.map((cuota) => ({
      ...cuota,
      pendiente: estaActivo && cuota.estado !== 'Pagada' ? pendienteCuota(cuota) : 0,
    })),
  }
}
