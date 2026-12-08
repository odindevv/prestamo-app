import { consultarPrestamos, guardarCambios, insertarPrestamo, limiteDisponible } from '../datos/prestamos.js'
import { enTransaccion } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'
import { actualizarEstados, crearPrestamo, presentarPrestamo } from '../logica/prestamos.js'

export function listarPrestamos() {
  return enTransaccion(async (conexion) => {
    const prestamos = await consultarPrestamos(conexion, 'ORDER BY p.id FOR UPDATE OF p')

    for (const prestamo of prestamos) {
      const antes = JSON.stringify(prestamo)
      actualizarEstados(prestamo)
      const cambio = JSON.stringify(prestamo) !== antes
      if (cambio) await guardarCambios(conexion, prestamo)
    }

    return prestamos.map(presentarPrestamo)
  })
}

export function abrirPrestamo(clienteId, parametros) {
  return enTransaccion(async (conexion) => {
    await exigirClienteActivo(conexion, clienteId)
    await exigirTipoPrestamoActivo(conexion, parametros.tipoPrestamoId)

    const disponible = await limiteDisponible(conexion, clienteId)
    if (parametros.monto > disponible) {
      throw new ErrorDeSolicitud('El monto supera el límite de crédito disponible del cliente.')
    }

    const prestamo = crearPrestamo(clienteId, parametros)
    await insertarPrestamo(conexion, prestamo)
    return presentarPrestamo(prestamo)
  })
}

export async function exigirClienteActivo(conexion, clienteId) {
  const { rows } = await conexion.query('SELECT es_cliente, estado FROM clientes WHERE id = $1 FOR UPDATE', [clienteId])
  const cliente = rows[0]

  if (!cliente || !cliente.es_cliente) throw new ErrorDeSolicitud('El cliente indicado no existe.', 404)
  if (cliente.estado !== 'Activo') throw new ErrorDeSolicitud('El cliente está inactivo.')
}

export async function exigirTipoPrestamoActivo(conexion, tipoPrestamoId) {
  const { rows } = await conexion.query('SELECT estado FROM tipos_prestamo WHERE id = $1', [tipoPrestamoId])
  const tipo = rows[0]

  if (!tipo) throw new ErrorDeSolicitud('El tipo de préstamo no existe.', 404)
  if (tipo.estado !== 'Activo') throw new ErrorDeSolicitud('El tipo de préstamo está inactivo.')
}
