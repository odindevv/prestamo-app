import pg from 'pg'
import { CONEXION } from './config.js'

const TIPO_NUMERIC = 1700
const TIPO_DATE = 1082
const TIPO_TIMESTAMP = 1114
const ESPERA_MAXIMA_MS = 10000

pg.types.setTypeParser(TIPO_NUMERIC, Number)
pg.types.setTypeParser(TIPO_DATE, (valor) => valor)
pg.types.setTypeParser(TIPO_TIMESTAMP, (valor) => valor)

export const pool = new pg.Pool({
  connectionString: CONEXION.url,
  ssl: CONEXION.usarSsl ? { rejectUnauthorized: false } : false,
  connectionTimeoutMillis: ESPERA_MAXIMA_MS,
})

pool.on('error', (error) => {
  console.error(`Se perdió una conexión con la base de datos: ${error.code ?? error.name}`)
})

export async function probarConexion() {
  try {
    await pool.query('SELECT 1')
    console.log('Conectado a la base de datos.')
  } catch (error) {
    console.error(`No se pudo conectar a la base de datos: ${error.code ?? error.message}`)
  }
}

export async function enTransaccion(operacion) {
  const conexion = await pool.connect()

  try {
    await conexion.query('BEGIN')
    const resultado = await operacion(conexion)
    await conexion.query('COMMIT')
    return resultado
  } catch (error) {
    await conexion.query('ROLLBACK')
    throw error
  } finally {
    conexion.release()
  }
}

export async function insertar(conexion, tabla, campos) {
  const columnas = Object.keys(campos)
  const marcadores = columnas.map((columna, indice) => `$${indice + 1}`)

  const resultado = await conexion.query(
    `INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES (${marcadores.join(', ')}) RETURNING id`,
    Object.values(campos),
  )
  return resultado.rows[0].id
}

export async function actualizar(conexion, tabla, id, campos) {
  const columnas = Object.keys(campos)
  const asignaciones = columnas.map((columna, indice) => `${columna} = $${indice + 1}`)

  const resultado = await conexion.query(
    `UPDATE ${tabla} SET ${asignaciones.join(', ')} WHERE id = $${columnas.length + 1}`,
    [...Object.values(campos), id],
  )
  return resultado.rowCount
}
