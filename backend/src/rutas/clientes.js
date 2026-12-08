import { Router } from 'express'
import { buscarPersonasPorDocumento, guardarCliente, listarPersonas } from '../datos/clientes.js'
import { ErrorDeSolicitud } from '../errores.js'
import { validarCliente } from '../validaciones/cliente.js'

const rutas = Router()

function leerClienteYGarante(solicitud) {
  const { cliente, garante } = solicitud.body ?? {}
  if (!cliente || !garante) throw new ErrorDeSolicitud('Faltan los datos del cliente o del garante.')

  const errores = validarCliente(cliente, garante)
  if (Object.keys(errores).length > 0) {
    throw new ErrorDeSolicitud('Hay datos que no son válidos.', 400, errores)
  }

  return { cliente, garante }
}

rutas.get('/', async (solicitud, respuesta) => {
  const { documento } = solicitud.query
  const personas = documento ? await buscarPersonasPorDocumento(documento) : await listarPersonas()
  respuesta.json(personas)
})

rutas.post('/', async (solicitud, respuesta) => {
  const { cliente, garante } = leerClienteYGarante(solicitud)
  const guardado = await guardarCliente({ ...cliente, id: null }, garante)
  respuesta.status(201).json(guardado)
})

rutas.put('/:id', async (solicitud, respuesta) => {
  const { cliente, garante } = leerClienteYGarante(solicitud)
  const guardado = await guardarCliente({ ...cliente, id: Number(solicitud.params.id) }, garante)
  respuesta.json(guardado)
})

export default rutas
