import { actualizar, insertar, pool } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'

export async function listarTiposPrestamo() {
  const { rows } = await pool.query('SELECT id, nombre, descripcion, estado FROM tipos_prestamo ORDER BY id')
  return rows
}

export async function guardarTipoPrestamo(tipo) {
  const { rows: repetidos } = await pool.query(
    'SELECT id FROM tipos_prestamo WHERE LOWER(nombre) = LOWER($1) AND id <> $2',
    [tipo.nombre, tipo.id ?? 0],
  )
  if (repetidos.length > 0) throw new ErrorDeSolicitud('Ya existe un tipo de préstamo con ese nombre.', 409)

  const campos = { nombre: tipo.nombre, descripcion: tipo.descripcion, estado: tipo.estado }

  if (tipo.id) {
    const filasModificadas = await actualizar(pool, 'tipos_prestamo', tipo.id, campos)
    if (filasModificadas === 0) throw new ErrorDeSolicitud('El tipo de préstamo no existe.', 404)
    return { id: tipo.id, ...campos }
  }

  const id = await insertar(pool, 'tipos_prestamo', campos)
  return { id, ...campos }
}
