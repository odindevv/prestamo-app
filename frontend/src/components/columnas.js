import { buscarPersona, nombreCompleto, telefonoPrincipal } from '../api/clientes'
import { TIPOS_DOCUMENTO } from '../lib/documentos'
import { dinero } from '../lib/formato'

export const COLUMNAS_CLIENTE = [
  { titulo: 'Documento', valor: (cliente) => cliente.numeroDocumento },
  { titulo: 'Tipo', valor: (cliente) => TIPOS_DOCUMENTO[cliente.tipoDocumento].nombre },
  { titulo: 'Nombre', valor: nombreCompleto },
  { titulo: 'Teléfono', valor: telefonoPrincipal },
  { titulo: 'Estado', valor: (cliente) => cliente.estado, esEstado: true },
]

export const COLUMNAS_PRESTAMO = [
  { titulo: 'Número', valor: (prestamo) => prestamo.numero },
  { titulo: 'Cliente', valor: (prestamo) => nombreCompleto(buscarPersona(prestamo.clienteId)) },
  { titulo: 'Documento', valor: (prestamo) => buscarPersona(prestamo.clienteId).numeroDocumento },
  { titulo: 'Monto', valor: (prestamo) => dinero(prestamo.monto), numerica: true },
  { titulo: 'Capital pendiente', valor: (prestamo) => dinero(prestamo.capitalPendiente), numerica: true },
  { titulo: 'Estado', valor: (prestamo) => prestamo.estado, esEstado: true },
]

export const COLUMNAS_TIPO_PRESTAMO = [
  { titulo: 'Nombre', valor: (tipo) => tipo.nombre },
  { titulo: 'Descripción', valor: (tipo) => tipo.descripcion },
  { titulo: 'Estado', valor: (tipo) => tipo.estado, esEstado: true },
]
