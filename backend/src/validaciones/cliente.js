import { correoValido, documentoValido, MASCARA_TELEFONO, telefonoValido } from './documentos.js'

const OBLIGATORIO = 'Campo obligatorio.'
const CLASIFICACIONES = ['A', 'B', 'C']
const ESTADOS = ['Activo', 'Inactivo']

function estaVacio(valor) {
  return String(valor ?? '').trim() === ''
}

function errorDeDocumento(tipo, numero) {
  if (estaVacio(numero)) return OBLIGATORIO
  if (!documentoValido(tipo, numero)) return 'El formato del documento no es válido.'
  return null
}

function errorDeTelefono(telefono) {
  if (estaVacio(telefono)) return OBLIGATORIO
  if (!telefonoValido(telefono)) return `Formato esperado: ${MASCARA_TELEFONO}`
  return null
}

function fechaDeHoy() {
  return new Date().toLocaleDateString('en-CA')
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
  exigir('nacionalidad', cliente.nacionalidad)
  exigir('fechaNacimiento', cliente.fechaNacimiento)
  exigir('estadoCivil', cliente.estadoCivil)
  if (cliente.fechaNacimiento >= fechaDeHoy()) errores.fechaNacimiento = 'Debe ser anterior a hoy.'
  if (cliente.correo && !correoValido(cliente.correo)) errores.correo = 'Correo no válido.'
  if (!ESTADOS.includes(cliente.estado)) errores.estado = 'Estado no válido.'

  exigir('direccion', cliente.direccion)
  exigir('referenciaDireccion', cliente.referenciaDireccion)

  const telefonos = cliente.telefonos ?? []
  if (telefonos.length === 0) errores.telefonos = 'Indique al menos un teléfono.'
  telefonos.forEach((telefono, indice) => {
    agregar(`telefonos.${indice}.numero`, errorDeTelefono(telefono.numero))
  })

  if (estaVacio(cliente.limiteCredito) || !(Number(cliente.limiteCredito) >= 0)) {
    errores.limiteCredito = 'Indique un límite de crédito válido.'
  }
  if (!CLASIFICACIONES.includes(cliente.clasificacion)) errores.clasificacion = 'Clasificación no válida.'

  const laboral = cliente.laboral ?? {}
  exigir('laboral.empresa', laboral.empresa)
  exigir('laboral.cargo', laboral.cargo)
  exigir('laboral.tiempo', laboral.tiempo)
  exigir('laboral.direccion', laboral.direccion)
  agregar('laboral.telefono', errorDeTelefono(laboral.telefono))
  if (!(Number(laboral.sueldo) > 0)) errores['laboral.sueldo'] = 'Indique el sueldo.'

  agregar('garante.numeroDocumento', errorDeDocumento(garante.tipoDocumento, garante.numeroDocumento))
  if (!estaVacio(garante.numeroDocumento) && garante.numeroDocumento === cliente.numeroDocumento) {
    errores['garante.numeroDocumento'] = 'El garante no puede ser el mismo cliente.'
  }
  if (!garante.id) {
    exigir('garante.nombres', garante.nombres)
    exigir('garante.apellidos', garante.apellidos)
    exigir('garante.nacionalidad', garante.nacionalidad)
    exigir('garante.direccion', garante.direccion)
    exigir('garante.empresa', garante.empresa)
    exigir('garante.cargo', garante.cargo)
    agregar('garante.telefono', errorDeTelefono(garante.telefono))
    if (garante.correo && !correoValido(garante.correo)) errores['garante.correo'] = 'Correo no válido.'
  }

  const familiares = cliente.familiares ?? []
  familiares.forEach((familiar, indice) => {
    const tieneDatos = familiar.nombre || familiar.parentesco || familiar.telefono || familiar.direccion
    if (!tieneDatos) return
    exigir(`familiares.${indice}.nombre`, familiar.nombre)
    exigir(`familiares.${indice}.parentesco`, familiar.parentesco)
    agregar(`familiares.${indice}.telefono`, errorDeTelefono(familiar.telefono))
  })

  const referencias = cliente.referencias ?? []
  if (referencias.length !== 3) errores.referencias = 'Se requieren tres referencias personales.'
  referencias.forEach((referencia, indice) => {
    exigir(`referencias.${indice}.nombre`, referencia.nombre)
    agregar(`referencias.${indice}.telefono`, errorDeTelefono(referencia.telefono))
  })

  return errores
}
