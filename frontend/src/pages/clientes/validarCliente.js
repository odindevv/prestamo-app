import { correoValido, documentoValido, MASCARA_TELEFONO, telefonoValido, TIPOS_DOCUMENTO } from '../../lib/documentos'
import { hoy } from '../../lib/formato'

const OBLIGATORIO = 'Campo obligatorio.'

const PESTANA_POR_CAMPO = {
  direccion: 'contacto',
  referenciaDireccion: 'contacto',
  telefonos: 'contacto',
  limiteCredito: 'credito',
  laboral: 'credito',
  garante: 'garante',
  familiares: 'familiares',
  referencias: 'referencias',
}

export function pestanaDelError(clave) {
  const campo = clave.split('.')[0]
  return PESTANA_POR_CAMPO[campo] ?? 'generales'
}

function estaVacio(valor) {
  return String(valor ?? '').trim() === ''
}

function errorDeDocumento(tipo, numero) {
  if (estaVacio(numero)) return OBLIGATORIO
  if (!documentoValido(tipo, numero)) return `Formato esperado: ${TIPOS_DOCUMENTO[tipo].mascara}`
  return null
}

function errorDeTelefono(telefono) {
  if (estaVacio(telefono)) return OBLIGATORIO
  if (!telefonoValido(telefono)) return `Formato esperado: ${MASCARA_TELEFONO}`
  return null
}

export function validarCliente(cliente, garante) {
  const errores = {}

  function agregar(clave, error) {
    if (error) errores[clave] = error
  }

  function exigir(clave, valor) {
    if (estaVacio(valor)) errores[clave] = OBLIGATORIO
  }

  agregar('numeroDocumento', errorDeDocumento(cliente.tipoDocumento, cliente.numeroDocumento))
  exigir('nombres', cliente.nombres)
  exigir('apellidos', cliente.apellidos)
  exigir('fechaNacimiento', cliente.fechaNacimiento)
  if (cliente.fechaNacimiento >= hoy()) errores.fechaNacimiento = 'Debe ser anterior a hoy.'
  if (cliente.correo && !correoValido(cliente.correo)) errores.correo = 'Correo no válido.'

  exigir('direccion', cliente.direccion)
  exigir('referenciaDireccion', cliente.referenciaDireccion)
  cliente.telefonos.forEach((telefono, indice) => {
    agregar(`telefonos.${indice}.numero`, errorDeTelefono(telefono.numero))
  })

  if (estaVacio(cliente.limiteCredito) || Number(cliente.limiteCredito) < 0) {
    errores.limiteCredito = 'Indique un límite de crédito válido.'
  }
  exigir('laboral.empresa', cliente.laboral.empresa)
  exigir('laboral.cargo', cliente.laboral.cargo)
  exigir('laboral.tiempo', cliente.laboral.tiempo)
  exigir('laboral.direccion', cliente.laboral.direccion)
  agregar('laboral.telefono', errorDeTelefono(cliente.laboral.telefono))
  if (!(Number(cliente.laboral.sueldo) > 0)) errores['laboral.sueldo'] = 'Indique el sueldo.'

  agregar('garante.numeroDocumento', errorDeDocumento(garante.tipoDocumento, garante.numeroDocumento))
  if (garante.numeroDocumento !== '' && garante.numeroDocumento === cliente.numeroDocumento) {
    errores['garante.numeroDocumento'] = 'El garante no puede ser el mismo cliente.'
  }
  if (!garante.id) {
    exigir('garante.nombres', garante.nombres)
    exigir('garante.apellidos', garante.apellidos)
    exigir('garante.direccion', garante.direccion)
    exigir('garante.empresa', garante.empresa)
    exigir('garante.cargo', garante.cargo)
    agregar('garante.telefono', errorDeTelefono(garante.telefono))
    if (garante.correo && !correoValido(garante.correo)) errores['garante.correo'] = 'Correo no válido.'
  }

  cliente.familiares.forEach((familiar, indice) => {
    const tieneDatos = familiar.nombre || familiar.parentesco || familiar.telefono || familiar.direccion
    if (!tieneDatos) return
    exigir(`familiares.${indice}.nombre`, familiar.nombre)
    exigir(`familiares.${indice}.parentesco`, familiar.parentesco)
    agregar(`familiares.${indice}.telefono`, errorDeTelefono(familiar.telefono))
  })

  cliente.referencias.forEach((referencia, indice) => {
    exigir(`referencias.${indice}.nombre`, referencia.nombre)
    agregar(`referencias.${indice}.telefono`, errorDeTelefono(referencia.telefono))
  })

  return errores
}
