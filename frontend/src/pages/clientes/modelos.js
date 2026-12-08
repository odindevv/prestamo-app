import { telefonoPrincipal } from '../../api/clientes'

export const NACIONALIDADES = [
  'Dominicana',
  'Haitiana',
  'Estadounidense',
  'Venezolana',
  'Colombiana',
  'Española',
  'Otra',
]
export const ESTADOS_CIVILES = ['Soltero/a', 'Casado/a', 'Unión libre', 'Divorciado/a', 'Viudo/a']
export const TIPOS_TELEFONO = ['Celular', 'Casa', 'Trabajo']
export const ESTADOS = ['Activo', 'Inactivo']
export const CLASIFICACIONES = [
  { valor: 'A', texto: 'A - Excelente' },
  { valor: 'B', texto: 'B - Bueno' },
  { valor: 'C', texto: 'C - Regular' },
]

export function clienteVacio() {
  return {
    id: null,
    tipoDocumento: 'cedula',
    numeroDocumento: '',
    nombres: '',
    apellidos: '',
    nacionalidad: 'Dominicana',
    fechaNacimiento: '',
    estadoCivil: 'Soltero/a',
    correo: '',
    direccion: '',
    referenciaDireccion: '',
    limiteCredito: '',
    clasificacion: 'B',
    estado: 'Activo',
    telefonos: [{ tipo: 'Celular', numero: '', principal: true }],
    laboral: { empresa: '', cargo: '', tiempo: '', sueldo: '', telefono: '', direccion: '' },
    familiares: [
      { tipo: 'Cercano', nombre: '', parentesco: '', telefono: '', direccion: '' },
      { tipo: 'No convive', nombre: '', parentesco: '', telefono: '', direccion: '' },
    ],
    referencias: [
      { nombre: '', telefono: '' },
      { nombre: '', telefono: '' },
      { nombre: '', telefono: '' },
    ],
  }
}

export function garanteVacio() {
  return {
    id: null,
    tipoDocumento: 'cedula',
    numeroDocumento: '',
    nombres: '',
    apellidos: '',
    nacionalidad: 'Dominicana',
    correo: '',
    direccion: '',
    referenciaDireccion: '',
    telefono: '',
    empresa: '',
    cargo: '',
    sueldo: '',
  }
}

export function clienteDesdePersona(persona) {
  const vacio = clienteVacio()
  const copia = structuredClone(persona)

  return {
    ...vacio,
    ...copia,
    telefonos: copia.telefonos.length > 0 ? copia.telefonos : vacio.telefonos,
    familiares: copia.familiares.length > 0 ? copia.familiares : vacio.familiares,
    referencias: copia.referencias.length > 0 ? copia.referencias : vacio.referencias,
  }
}

export function garanteDesdePersona(persona) {
  if (!persona) return garanteVacio()

  return {
    id: persona.id,
    tipoDocumento: persona.tipoDocumento,
    numeroDocumento: persona.numeroDocumento,
    nombres: persona.nombres,
    apellidos: persona.apellidos,
    nacionalidad: persona.nacionalidad,
    correo: persona.correo,
    direccion: persona.direccion,
    referenciaDireccion: persona.referenciaDireccion,
    telefono: telefonoPrincipal(persona),
    empresa: persona.laboral.empresa,
    cargo: persona.laboral.cargo,
    sueldo: persona.laboral.sueldo,
  }
}
