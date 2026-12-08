import { ErrorDeSolicitud } from '../errores.js'
import { cuotaNivelada, tasaDelPeriodo } from './amortizacion.js'
import { dinero, redondear, sumar } from './formato.js'
import { actualizarEstados, conceptosEnCero, CONCEPTOS, moraPendiente, pendiente, saldo } from './prestamos.js'

export const TIPOS_PAGO = ['normal', 'abono_capital', 'solo_mora']
export const MODOS_DE_ABONO = ['cuota', 'plazo']

export function distribuirPago(prestamo, pago) {
  if (prestamo.estado !== 'Activo') throw new ErrorDeSolicitud('El préstamo no está activo.')

  actualizarEstados(prestamo)

  let detalle
  if (pago.tipo === 'abono_capital') {
    detalle = abonarACapital(prestamo, pago.monto, pago.modo)
  } else if (pago.tipo === 'solo_mora') {
    detalle = cobrarCuotas(prestamo, pago.monto, ['mora'], moraPendiente(prestamo))
  } else {
    detalle = cobrarCuotas(prestamo, pago.monto, CONCEPTOS, saldo(prestamo, 'general'))
  }

  actualizarEstados(prestamo)

  const totales = conceptosEnCero()
  for (const concepto of CONCEPTOS) {
    totales[concepto] = sumar(detalle, (linea) => linea[concepto])
  }

  return { detalle, totales, balancePosterior: saldo(prestamo, 'general') }
}

function cobrarCuotas(prestamo, monto, conceptos, maximo) {
  if (maximo <= 0) throw new ErrorDeSolicitud('No hay nada pendiente por cobrar.')
  if (monto > maximo) throw new ErrorDeSolicitud(`El monto supera lo pendiente (${dinero(maximo)}).`)

  const detalle = []
  let resto = monto

  for (let indice = 0; indice < prestamo.cuotas.length && resto > 0; indice++) {
    const cuota = prestamo.cuotas[indice]
    const linea = { cuota: cuota.numero, ...conceptosEnCero() }

    for (const concepto of conceptos) {
      const aplicado = Math.min(pendiente(cuota, concepto), resto)
      cuota.pagado[concepto] = redondear(cuota.pagado[concepto] + aplicado)
      linea[concepto] = aplicado
      resto = redondear(resto - aplicado)
    }

    prestamo.capitalPendiente = redondear(prestamo.capitalPendiente - linea.capital)

    const totalAplicado = sumar(CONCEPTOS, (concepto) => linea[concepto])
    if (totalAplicado > 0) detalle.push(linea)

    actualizarEstados(prestamo)
  }

  return detalle
}

function abonarACapital(prestamo, monto, modo) {
  if (moraPendiente(prestamo) > 0) {
    throw new ErrorDeSolicitud('No se puede abonar a capital mientras exista mora pendiente.')
  }

  const cuotasFuturas = prestamo.cuotas.filter((cuota) => cuota.estado === 'Pendiente')
  if (cuotasFuturas.length === 0) throw new ErrorDeSolicitud('No hay cuotas futuras sin vencer para recalcular.')

  const cuotasComprometidas = prestamo.cuotas.filter((cuota) => cuota.estado !== 'Pendiente')
  const capitalComprometido = sumar(cuotasComprometidas, (cuota) => pendiente(cuota, 'capital'))
  const capitalAbonable = redondear(prestamo.capitalPendiente - capitalComprometido)
  if (monto > capitalAbonable) {
    throw new ErrorDeSolicitud(`El abono no puede superar el capital no vencido (${dinero(capitalAbonable)}).`)
  }

  const nuevoCapital = redondear(capitalAbonable - monto)
  const filas = recalcularCuotas(prestamo, nuevoCapital, cuotasFuturas, modo)

  prestamo.capitalPendiente = redondear(prestamo.capitalPendiente - monto)
  reemplazarCuotasFuturas(prestamo, cuotasFuturas, filas)

  return [{ cuota: null, ...conceptosEnCero(), capital: monto }]
}

function recalcularCuotas(prestamo, capital, cuotasFuturas, modo) {
  if (capital <= 0) return []

  const tasa = tasaDelPeriodo(prestamo.tasa, prestamo.tipoPlazo)
  const primera = cuotasFuturas[0]
  const cantidad = cuotasFuturas.length
  const reducePlazo = modo === 'plazo'

  if (prestamo.amortizacion === 'fijo') {
    const abono = Math.min(primera.capital, capital)
    return [{ capital: abono, interes: redondear(capital * tasa), balance: redondear(capital - abono) }]
  }

  if (prestamo.amortizacion === 'absoluto') {
    const capitalPorCuota = reducePlazo ? primera.capital : redondear(capital / cantidad)
    return filasDeSaldoAbsoluto(capital, tasa, capitalPorCuota, cantidad)
  }

  const valorCuota = reducePlazo ? primera.capital + primera.interes : cuotaNivelada(capital, tasa, cantidad)
  return filasDeSaldoInsoluto(capital, tasa, valorCuota, cantidad)
}

function filasDeSaldoAbsoluto(capital, tasa, capitalPorCuota, cantidadMaxima) {
  const filas = []
  let balance = capital

  while (balance > 0) {
    const esUltima = filas.length + 1 === cantidadMaxima
    const abono = esUltima ? balance : Math.min(capitalPorCuota, balance)
    balance = redondear(balance - abono)
    filas.push({ capital: abono, interes: redondear(capital * tasa), balance })
  }

  return filas
}

function filasDeSaldoInsoluto(capital, tasa, valorCuota, cantidadMaxima) {
  const filas = []
  let balance = capital

  while (balance > 0) {
    const esUltima = filas.length + 1 === cantidadMaxima
    const interes = redondear(balance * tasa)
    const abono = esUltima ? balance : Math.min(redondear(valorCuota - interes), balance)
    balance = redondear(balance - abono)
    filas.push({ capital: abono, interes, balance })
  }

  return filas
}

function reemplazarCuotasFuturas(prestamo, cuotasFuturas, filas) {
  cuotasFuturas.slice(0, filas.length).forEach((cuota, indice) => {
    cuota.capital = filas[indice].capital
    cuota.interes = filas[indice].interes
    cuota.balance = filas[indice].balance
    cuota.valorCuota = redondear(cuota.capital + cuota.interes + cuota.seguro + cuota.gasto)
  })

  const sobrantes = cuotasFuturas.slice(filas.length)
  prestamo.cuotas = prestamo.cuotas.filter((cuota) => !sobrantes.includes(cuota))
  prestamo.cuotas.forEach((cuota, indice) => {
    cuota.numero = indice + 1
  })
}
