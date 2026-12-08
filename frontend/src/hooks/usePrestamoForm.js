import { useState } from 'react'
import { calcularTabla, sumarPeriodos } from '../lib/amortizacion'
import { dinero, hoy } from '../lib/formato'

const CAMPOS_QUE_MUEVEN_EL_PRIMER_PAGO = ['fechaApertura', 'tipoPlazo', 'incluyeSabado', 'incluyeDomingo']
const PLAZO_MAXIMO = 600

function valoresIniciales() {
  const fechaApertura = hoy()
  return {
    tipoPrestamoId: '',
    monto: '',
    plazo: '',
    tasa: '',
    tipoPlazo: 'mensual',
    amortizacion: 'insoluto',
    incluyeSabado: true,
    incluyeDomingo: false,
    tipoMora: 'porcentaje',
    valorMora: '',
    seguroTipo: 'repartido',
    seguroMonto: '0',
    gastoCierre: '0',
    gastoFinanciado: false,
    fechaApertura,
    fechaPrimerPago: sumarPeriodos(fechaApertura, 'mensual', 1),
  }
}

function convertirANumeros(valores) {
  return {
    ...valores,
    tipoPrestamoId: Number(valores.tipoPrestamoId),
    monto: Number(valores.monto),
    plazo: Number(valores.plazo),
    tasa: Number(valores.tasa),
    valorMora: Number(valores.valorMora),
    seguroMonto: Number(valores.seguroMonto),
    gastoCierre: Number(valores.gastoCierre),
  }
}

function validar(valores, limite, minimo) {
  const errores = {}
  const monto = Number(valores.monto)
  const plazo = Number(valores.plazo)
  const gastoCierre = Number(valores.gastoCierre)

  if (valores.tipoPrestamoId === '') errores.tipoPrestamoId = 'Seleccione el tipo de préstamo.'

  if (!(monto > 0)) errores.monto = 'Indique un monto mayor que cero.'
  else if (limite !== null && monto > limite) errores.monto = `Supera el límite disponible (${dinero(limite)}).`
  else if (minimo !== null && monto < minimo)
    errores.monto = `No puede ser menor a los saldos a cancelar (${dinero(minimo)}).`

  if (!Number.isInteger(plazo) || plazo < 1) errores.plazo = 'Indique una cantidad entera de cuotas.'
  else if (plazo > PLAZO_MAXIMO) errores.plazo = `El máximo es ${PLAZO_MAXIMO} cuotas.`

  if (valores.tasa === '' || Number(valores.tasa) < 0) errores.tasa = 'Indique la tasa mensual.'
  if (valores.valorMora === '' || Number(valores.valorMora) < 0) errores.valorMora = 'Indique la mora (puede ser 0).'
  if (Number(valores.seguroMonto) < 0) errores.seguroMonto = 'No puede ser negativo.'

  if (gastoCierre < 0) errores.gastoCierre = 'No puede ser negativo.'
  else if (!valores.gastoFinanciado && monto > 0 && gastoCierre >= monto)
    errores.gastoCierre = 'Debe ser menor que el monto.'

  if (valores.fechaApertura === '') errores.fechaApertura = 'Campo obligatorio.'
  if (valores.fechaPrimerPago === '') errores.fechaPrimerPago = 'Campo obligatorio.'
  else if (valores.fechaPrimerPago <= valores.fechaApertura)
    errores.fechaPrimerPago = 'Debe ser posterior a la apertura.'

  return errores
}

export function usePrestamoForm(limite = null, minimo = null) {
  const [valores, setValores] = useState(valoresIniciales())
  const [tabla, setTabla] = useState(null)
  const [mostrarErrores, setMostrarErrores] = useState(false)
  const [primerPagoEditado, setPrimerPagoEditado] = useState(false)

  const errores = mostrarErrores ? validar(valores, limite, minimo) : {}

  function cambiar(campo, valor) {
    const nuevos = { ...valores, [campo]: valor }

    if (campo === 'fechaPrimerPago') setPrimerPagoEditado(true)

    const hayQueSugerirFecha =
      CAMPOS_QUE_MUEVEN_EL_PRIMER_PAGO.includes(campo) && !primerPagoEditado && nuevos.fechaApertura !== ''
    if (hayQueSugerirFecha) {
      nuevos.fechaPrimerPago = sumarPeriodos(nuevos.fechaApertura, nuevos.tipoPlazo, 1, nuevos)
    }

    setValores(nuevos)
    setTabla(null)
  }

  function calcular() {
    setMostrarErrores(true)
    const hayErrores = Object.keys(validar(valores, limite, minimo)).length > 0
    setTabla(hayErrores ? null : calcularTabla(convertirANumeros(valores)))
  }

  function descartarCalculo() {
    setTabla(null)
  }

  function limpiar() {
    setValores(valoresIniciales())
    setTabla(null)
    setMostrarErrores(false)
    setPrimerPagoEditado(false)
  }

  return {
    valores,
    errores,
    tabla,
    parametros: convertirANumeros(valores),
    cambiar,
    calcular,
    descartarCalculo,
    limpiar,
  }
}
