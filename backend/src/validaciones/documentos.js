export const TIPOS_DOCUMENTO = {
  cedula: { mascara: '000-0000000-0', formato: /^\d{3}-\d{7}-\d$/ },
  rnc: { mascara: '0-00-00000-0', formato: /^\d-\d{2}-\d{5}-\d$/ },
  pasaporte: { mascara: 'AA0000000', formato: /^[A-Z]{2}\d{7}$/ },
}

export const MASCARA_TELEFONO = '000-000-0000'

export function documentoValido(tipo, numero) {
  const tipoDocumento = TIPOS_DOCUMENTO[tipo]
  return tipoDocumento !== undefined && tipoDocumento.formato.test(numero)
}

export function telefonoValido(telefono) {
  return /^\d{3}-\d{3}-\d{4}$/.test(telefono)
}

export function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
}
