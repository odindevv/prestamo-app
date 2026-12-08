export function redondear(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100
}

export function sumar(lista, obtenerValor) {
  return redondear(lista.reduce((total, elemento) => total + obtenerValor(elemento), 0))
}

export function dinero(valor) {
  const numero = Number(valor).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return 'RD$ ' + numero
}

export function textoAFecha(texto) {
  const [anio, mes, dia] = texto.slice(0, 10).split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

export function fechaATexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

export function hoy() {
  return fechaATexto(new Date())
}

export function fechaYHoraActual() {
  const hora = new Date().toLocaleTimeString('en-GB')
  return `${hoy()} ${hora}`
}

export function fechaCorta(texto) {
  const [anio, mes, dia] = texto.slice(0, 10).split('-')
  return `${dia}/${mes}/${anio}`
}
