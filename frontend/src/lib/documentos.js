export const TIPOS_DOCUMENTO = {
  cedula: { nombre: 'Cédula', mascara: '000-0000000-0', formato: /^\d{3}-\d{7}-\d$/ },
  rnc: { nombre: 'RNC', mascara: '0-00-00000-0', formato: /^\d-\d{2}-\d{5}-\d$/ },
  pasaporte: { nombre: 'Pasaporte', mascara: 'AA0000000', formato: /^[A-Z]{2}\d{7}$/ },
}

export const OPCIONES_DOCUMENTO = Object.entries(TIPOS_DOCUMENTO).map(([valor, tipo]) => ({
  valor,
  texto: tipo.nombre,
}))

export const MASCARA_TELEFONO = '000-000-0000'

export function documentoValido(tipo, numero) {
  return TIPOS_DOCUMENTO[tipo].formato.test(numero)
}

export function telefonoValido(telefono) {
  return /^\d{3}-\d{3}-\d{4}$/.test(telefono)
}

export function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
}

export function aplicarMascara(texto, mascara) {
  const caracteres = texto
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .split('')
  let resultado = ''

  for (const simbolo of mascara) {
    if (caracteres.length === 0) break

    const esperaDigito = simbolo === '0'
    const esperaLetra = simbolo === 'A'
    if (!esperaDigito && !esperaLetra) {
      resultado += simbolo
      continue
    }

    const caracter = caracteres.shift()
    const esValido = esperaDigito ? /\d/.test(caracter) : /[A-Z]/.test(caracter)
    if (!esValido) break
    resultado += caracter
  }

  return resultado
}
