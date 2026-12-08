import { db, notificarCambio } from './db'
import { pedir } from './http'

export function nombreCompleto(persona) {
  if (!persona) return ''
  return `${persona.nombres} ${persona.apellidos}`.trim()
}

export function telefonoPrincipal(persona) {
  const telefonos = persona?.telefonos ?? []
  const principal = telefonos.find((telefono) => telefono.principal) ?? telefonos[0]
  return principal ? principal.numero : ''
}

export function buscarPersona(id) {
  return db.personas.find((persona) => persona.id === id)
}

export async function cargarClientes() {
  db.personas = await pedir('GET', '/clientes')
  notificarCambio()
}

export async function buscarPorDocumento(numeroDocumento) {
  const personas = await pedir('GET', '/clientes?documento=' + encodeURIComponent(numeroDocumento))
  return personas[0] ?? null
}

export async function guardarCliente(cliente, garante) {
  const esNuevo = cliente.id === null
  const guardado = esNuevo
    ? await pedir('POST', '/clientes', { cliente, garante })
    : await pedir('PUT', `/clientes/${cliente.id}`, { cliente, garante })

  await cargarClientes()
  return buscarPersona(guardado.id)
}
