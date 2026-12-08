import { fechaATexto, redondear, sumar, textoAFecha } from './formato'

export const TIPOS_PLAZO = [
  { id: 'diario', nombre: 'Diario', dias: 1 },
  { id: 'interdiario', nombre: 'Interdiario (cada 2 días)', dias: 2 },
  { id: 'semanal', nombre: 'Semanal', dias: 7 },
  { id: 'intersemanal', nombre: 'Intersemanal (cada 14 días)', dias: 14 },
  { id: 'quincenal', nombre: 'Quincenal', dias: 15 },
  { id: 'mensual', nombre: 'Mensual', dias: 30, meses: 1 },
  { id: 'trimestral', nombre: 'Trimestral', dias: 90, meses: 3 },
  { id: 'semestral', nombre: 'Semestral', dias: 180, meses: 6 },
  { id: 'anual', nombre: 'Anual', dias: 360, meses: 12 },
]

export const TIPOS_AMORTIZACION = [
  { id: 'absoluto', nombre: 'Saldo absoluto', ayuda: 'Capital e interés iguales en todas las cuotas.' },
  { id: 'insoluto', nombre: 'Saldo insoluto', ayuda: 'Cuota constante: el capital sube y el interés baja.' },
  {
    id: 'fijo',
    nombre: 'Saldo fijo',
    ayuda: 'Solo se guarda la primera cuota. Las demás se generan al saldar la anterior.',
  },
]

export function buscarTipoPlazo(id) {
  return TIPOS_PLAZO.find((tipo) => tipo.id === id)
}

export function buscarTipoAmortizacion(id) {
  return TIPOS_AMORTIZACION.find((tipo) => tipo.id === id)
}

export function tasaDelPeriodo(tasaMensual, tipoPlazo) {
  const dias = buscarTipoPlazo(tipoPlazo).dias
  return (Number(tasaMensual) / 100) * (dias / 30)
}

export function cuotaNivelada(capital, tasa, cantidadCuotas) {
  if (tasa === 0) return capital / cantidadCuotas
  return (capital * tasa) / (1 - Math.pow(1 + tasa, -cantidadCuotas))
}

export function sumarPeriodos(fechaTexto, tipoPlazo, cantidad, diasHabiles = {}) {
  const plazo = buscarTipoPlazo(tipoPlazo)
  const fecha = textoAFecha(fechaTexto)

  if (plazo.meses) return fechaATexto(sumarMeses(fecha, plazo.meses * cantidad))
  if (plazo.id === 'diario') return fechaATexto(sumarDiasHabiles(fecha, cantidad, diasHabiles))

  fecha.setDate(fecha.getDate() + plazo.dias * cantidad)
  return fechaATexto(fecha)
}

function sumarMeses(fecha, meses) {
  const destino = new Date(fecha.getFullYear(), fecha.getMonth() + meses, 1)
  const ultimoDiaDelMes = new Date(destino.getFullYear(), destino.getMonth() + 1, 0).getDate()
  destino.setDate(Math.min(fecha.getDate(), ultimoDiaDelMes))
  return destino
}

function sumarDiasHabiles(fecha, cantidad, { incluyeSabado = true, incluyeDomingo = true }) {
  const SABADO = 6
  const DOMINGO = 0
  let diasContados = 0

  while (diasContados < cantidad) {
    fecha.setDate(fecha.getDate() + 1)
    const dia = fecha.getDay()
    const seSalta = (dia === SABADO && !incluyeSabado) || (dia === DOMINGO && !incluyeDomingo)
    if (!seSalta) diasContados++
  }

  return fecha
}

function repartirEnPartesIguales(total, cantidad) {
  const parte = redondear(total / cantidad)
  const partes = Array(cantidad).fill(parte)
  partes[cantidad - 1] = redondear(total - parte * (cantidad - 1))
  return partes
}

function capitalEInteres(amortizacion, monto, cantidadCuotas, tasa, balance) {
  if (amortizacion === 'absoluto') {
    return { capital: redondear(monto / cantidadCuotas), interes: redondear(monto * tasa) }
  }

  const interes = redondear(balance * tasa)
  if (amortizacion === 'insoluto') {
    const valorCuota = cuotaNivelada(monto, tasa, cantidadCuotas)
    return { capital: redondear(valorCuota - interes), interes }
  }

  return { capital: redondear(monto / cantidadCuotas), interes }
}

export function calcularTabla(prestamo) {
  const { monto, plazo, tipoPlazo, amortizacion, fechaPrimerPago } = prestamo
  const tasa = tasaDelPeriodo(prestamo.tasa, tipoPlazo)

  const seguros =
    prestamo.seguroTipo === 'fijo'
      ? Array(plazo).fill(prestamo.seguroMonto)
      : repartirEnPartesIguales(prestamo.seguroMonto, plazo)

  const gastos = prestamo.gastoFinanciado ? repartirEnPartesIguales(prestamo.gastoCierre, plazo) : Array(plazo).fill(0)

  const cuotas = []
  let balance = monto

  for (let numeroCuota = 1; numeroCuota <= plazo; numeroCuota++) {
    const esUltima = numeroCuota === plazo
    const calculo = capitalEInteres(amortizacion, monto, plazo, tasa, balance)
    const capital = esUltima ? balance : calculo.capital
    const seguro = seguros[numeroCuota - 1]
    const gasto = gastos[numeroCuota - 1]
    balance = redondear(balance - capital)

    cuotas.push({
      numero: numeroCuota,
      capital,
      interes: calculo.interes,
      seguro,
      gasto,
      valorCuota: redondear(capital + calculo.interes + seguro + gasto),
      fecha: sumarPeriodos(fechaPrimerPago, tipoPlazo, numeroCuota - 1, prestamo),
      balance,
      restantes: plazo - numeroCuota,
    })
  }

  return {
    cuotas,
    desembolso: prestamo.gastoFinanciado ? monto : redondear(monto - prestamo.gastoCierre),
    fechaPrimerPago,
    totalCapital: sumar(cuotas, (cuota) => cuota.capital),
    totalInteres: sumar(cuotas, (cuota) => cuota.interes),
    totalSeguro: sumar(cuotas, (cuota) => cuota.seguro),
    totalGasto: sumar(cuotas, (cuota) => cuota.gasto),
    totalAPagar: sumar(cuotas, (cuota) => cuota.valorCuota),
  }
}
