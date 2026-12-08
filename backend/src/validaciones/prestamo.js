import { ErrorDeSolicitud } from '../errores.js'
import { TIPOS_AMORTIZACION, TIPOS_PLAZO } from '../logica/amortizacion.js'

const PLAZO_MAXIMO = 600
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/

function existe(lista, id) {
  return lista.some((elemento) => elemento.id === id)
}

function esNumero(valor) {
  return valor !== '' && valor !== null && Number.isFinite(Number(valor))
}

function convertirParametros(datos) {
  return {
    tipoPrestamoId: Number(datos.tipoPrestamoId),
    monto: Number(datos.monto),
    plazo: Number(datos.plazo),
    tasa: Number(datos.tasa),
    tipoPlazo: datos.tipoPlazo,
    amortizacion: datos.amortizacion,
    incluyeSabado: datos.incluyeSabado !== false,
    incluyeDomingo: datos.incluyeDomingo !== false,
    tipoMora: datos.tipoMora,
    valorMora: Number(datos.valorMora),
    seguroTipo: datos.seguroTipo,
    seguroMonto: Number(datos.seguroMonto ?? 0),
    gastoCierre: Number(datos.gastoCierre ?? 0),
    gastoFinanciado: datos.gastoFinanciado === true,
    fechaApertura: datos.fechaApertura,
    fechaPrimerPago: datos.fechaPrimerPago,
  }
}

function validarPrestamo(datos) {
  const errores = {}
  const monto = Number(datos.monto)
  const plazo = Number(datos.plazo)
  const gastoCierre = Number(datos.gastoCierre ?? 0)

  if (!Number.isInteger(Number(datos.tipoPrestamoId))) errores.tipoPrestamoId = 'Seleccione el tipo de préstamo.'
  if (!esNumero(datos.monto) || monto <= 0) errores.monto = 'Indique un monto mayor que cero.'

  if (!Number.isInteger(plazo) || plazo < 1) errores.plazo = 'Indique una cantidad entera de cuotas.'
  else if (plazo > PLAZO_MAXIMO) errores.plazo = `El máximo es ${PLAZO_MAXIMO} cuotas.`

  if (!esNumero(datos.tasa) || Number(datos.tasa) < 0) errores.tasa = 'Indique la tasa mensual.'
  if (!existe(TIPOS_PLAZO, datos.tipoPlazo)) errores.tipoPlazo = 'El tipo de plazo no es válido.'
  if (!existe(TIPOS_AMORTIZACION, datos.amortizacion)) errores.amortizacion = 'El tipo de amortización no es válido.'

  if (!['porcentaje', 'monto'].includes(datos.tipoMora)) errores.tipoMora = 'El tipo de mora no es válido.'
  if (!esNumero(datos.valorMora) || Number(datos.valorMora) < 0) errores.valorMora = 'Indique la mora.'

  if (!['fijo', 'repartido'].includes(datos.seguroTipo)) errores.seguroTipo = 'El tipo de seguro no es válido.'
  if (!(Number(datos.seguroMonto ?? 0) >= 0)) errores.seguroMonto = 'No puede ser negativo.'

  if (!(gastoCierre >= 0)) errores.gastoCierre = 'No puede ser negativo.'
  else if (datos.gastoFinanciado !== true && gastoCierre >= monto) errores.gastoCierre = 'Debe ser menor que el monto.'

  if (!FORMATO_FECHA.test(datos.fechaApertura)) errores.fechaApertura = 'Fecha no válida.'
  if (!FORMATO_FECHA.test(datos.fechaPrimerPago)) errores.fechaPrimerPago = 'Fecha no válida.'
  else if (datos.fechaPrimerPago <= datos.fechaApertura) errores.fechaPrimerPago = 'Debe ser posterior a la apertura.'

  return errores
}

export function leerPrestamo(datos) {
  const errores = validarPrestamo(datos ?? {})
  if (Object.keys(errores).length > 0) {
    throw new ErrorDeSolicitud('Hay datos del préstamo que no son válidos.', 400, errores)
  }
  return convertirParametros(datos)
}
