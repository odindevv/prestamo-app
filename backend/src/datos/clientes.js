import { USUARIO_ID } from '../config.js'
import { actualizar, enTransaccion, insertar, pool } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'

const CONSULTA_PERSONAS = `
  SELECT c.*, td.codigo AS tipo_documento, n.nombre AS nacionalidad
  FROM clientes c
  JOIN tipos_documento td ON td.id = c.tipo_documento_id
  JOIN nacionalidades n ON n.id = c.nacionalidad_id`

export function listarPersonas() {
  return consultarPersonas(pool, 'ORDER BY c.id')
}

export function buscarPersonasPorDocumento(numeroDocumento) {
  return consultarPersonas(pool, 'WHERE c.numero_documento = $1', [numeroDocumento])
}

export function guardarCliente(cliente, garante) {
  return enTransaccion(async (conexion) => {
    await exigirDocumentoLibre(conexion, cliente)

    const garanteId = await obtenerGaranteId(conexion, garante)
    const clienteId = await guardarPersona(conexion, cliente, true)
    await asignarGarante(conexion, clienteId, garanteId)

    const [guardado] = await consultarPersonas(conexion, 'WHERE c.id = $1', [clienteId])
    return guardado
  })
}

async function consultarPersonas(conexion, condicion, valores = []) {
  const { rows: filas } = await conexion.query(`${CONSULTA_PERSONAS} ${condicion}`, valores)
  if (filas.length === 0) return []

  const ids = filas.map((fila) => fila.id)
  const detalleDe = async (tabla) => {
    const resultado = await conexion.query(`SELECT * FROM ${tabla} WHERE cliente_id = ANY($1) ORDER BY id`, [ids])
    return resultado.rows
  }

  const telefonos = await detalleDe('clientes_telefonos')
  const laborales = await detalleDe('clientes_laborales')
  const familiares = await detalleDe('clientes_familiares')
  const referencias = await detalleDe('clientes_referencias')
  const garantes = await detalleDe('clientes_garantes')

  return filas.map((fila) => {
    const deEstaPersona = (detalle) => detalle.cliente_id === fila.id
    const laboral = laborales.find(deEstaPersona)
    const garanteVigente = garantes.filter(deEstaPersona).at(-1)

    return {
      id: fila.id,
      esCliente: fila.es_cliente,
      tipoDocumento: fila.tipo_documento,
      numeroDocumento: fila.numero_documento,
      nombres: fila.nombres,
      apellidos: fila.apellidos,
      nacionalidad: fila.nacionalidad,
      fechaNacimiento: fila.fecha_nacimiento ?? '',
      estadoCivil: fila.estado_civil,
      correo: fila.correo,
      direccion: fila.direccion,
      referenciaDireccion: fila.referencia_direccion,
      limiteCredito: fila.limite_credito,
      clasificacion: fila.clasificacion,
      estado: fila.estado,
      garanteId: garanteVigente ? garanteVigente.garante_id : null,
      telefonos: telefonos.filter(deEstaPersona).map((telefono) => ({
        tipo: telefono.tipo,
        numero: telefono.numero,
        principal: telefono.principal,
      })),
      laboral: {
        empresa: laboral?.empresa ?? '',
        cargo: laboral?.cargo_ocupacion ?? '',
        tiempo: laboral?.tiempo_laborando ?? '',
        sueldo: laboral?.sueldo ?? 0,
        telefono: laboral?.telefono_empresa ?? '',
        direccion: laboral?.direccion_empresa ?? '',
      },
      familiares: familiares.filter(deEstaPersona).map((familiar) => ({
        tipo: familiar.tipo,
        nombre: familiar.nombre,
        parentesco: familiar.parentesco,
        telefono: familiar.telefono,
        direccion: familiar.direccion,
      })),
      referencias: referencias.filter(deEstaPersona).map((referencia) => ({
        nombre: referencia.nombre,
        telefono: referencia.telefono,
      })),
    }
  })
}

async function obtenerGaranteId(conexion, garante) {
  if (!garante.id) {
    return guardarPersona(conexion, personaDesdeGarante(garante), false)
  }

  const { rows } = await conexion.query('SELECT id FROM clientes WHERE id = $1', [garante.id])
  if (rows.length === 0) throw new ErrorDeSolicitud('El garante indicado no existe.', 404)
  return garante.id
}

function personaDesdeGarante(garante) {
  return {
    id: null,
    tipoDocumento: garante.tipoDocumento,
    numeroDocumento: garante.numeroDocumento,
    nombres: garante.nombres,
    apellidos: garante.apellidos,
    nacionalidad: garante.nacionalidad,
    fechaNacimiento: '',
    estadoCivil: 'Soltero/a',
    correo: garante.correo,
    direccion: garante.direccion,
    referenciaDireccion: garante.referenciaDireccion,
    limiteCredito: 0,
    clasificacion: 'B',
    estado: 'Activo',
    telefonos: [{ tipo: 'Celular', numero: garante.telefono, principal: true }],
    laboral: {
      empresa: garante.empresa,
      cargo: garante.cargo,
      tiempo: '',
      sueldo: garante.sueldo,
      telefono: '',
      direccion: '',
    },
    familiares: [],
    referencias: [],
  }
}

async function guardarPersona(conexion, persona, esCliente) {
  await exigirDocumentoLibre(conexion, persona)

  const campos = {
    tipo_documento_id: await idDeTipoDocumento(conexion, persona.tipoDocumento),
    numero_documento: persona.numeroDocumento,
    nombres: persona.nombres.trim(),
    apellidos: persona.apellidos.trim(),
    nacionalidad_id: await idDeNacionalidad(conexion, persona.nacionalidad),
    fecha_nacimiento: persona.fechaNacimiento || null,
    estado_civil: persona.estadoCivil,
    correo: persona.correo ?? '',
    direccion: persona.direccion,
    referencia_direccion: persona.referenciaDireccion ?? '',
    limite_credito: Number(persona.limiteCredito),
    clasificacion: persona.clasificacion,
    estado: persona.estado,
  }

  const id = persona.id
    ? await modificarPersona(conexion, persona.id, campos, esCliente)
    : await crearPersona(conexion, campos, esCliente)

  await reemplazarTelefonos(conexion, id, persona.telefonos)
  await reemplazarDatosLaborales(conexion, id, persona.laboral)
  await reemplazarFamiliares(conexion, id, persona.familiares)
  await reemplazarReferencias(conexion, id, persona.referencias)
  return id
}

function crearPersona(conexion, campos, esCliente) {
  return insertar(conexion, 'clientes', { ...campos, es_cliente: esCliente, creado_por: USUARIO_ID })
}

async function modificarPersona(conexion, id, campos, esCliente) {
  const { rows } = await conexion.query('SELECT es_cliente FROM clientes WHERE id = $1 FOR UPDATE', [id])
  if (rows.length === 0) throw new ErrorDeSolicitud('El cliente indicado no existe.', 404)

  await actualizar(conexion, 'clientes', id, { ...campos, es_cliente: rows[0].es_cliente || esCliente })
  return id
}

async function exigirDocumentoLibre(conexion, persona) {
  const { rows } = await conexion.query('SELECT id FROM clientes WHERE numero_documento = $1 AND id <> $2', [
    persona.numeroDocumento,
    persona.id ?? 0,
  ])
  if (rows.length > 0) {
    throw new ErrorDeSolicitud(`El documento ${persona.numeroDocumento} ya está registrado.`, 409)
  }
}

async function idDeTipoDocumento(conexion, codigo) {
  const { rows } = await conexion.query('SELECT id FROM tipos_documento WHERE codigo = $1', [codigo])
  if (rows.length === 0) throw new ErrorDeSolicitud('El tipo de documento no existe.')
  return rows[0].id
}

async function idDeNacionalidad(conexion, nombre) {
  const { rows } = await conexion.query('SELECT id FROM nacionalidades WHERE nombre = $1', [nombre])
  if (rows.length === 0) throw new ErrorDeSolicitud('La nacionalidad no existe.')
  return rows[0].id
}

async function reemplazarTelefonos(conexion, clienteId, telefonos) {
  await conexion.query('DELETE FROM clientes_telefonos WHERE cliente_id = $1', [clienteId])

  for (const telefono of telefonos) {
    await insertar(conexion, 'clientes_telefonos', {
      cliente_id: clienteId,
      tipo: telefono.tipo,
      numero: telefono.numero,
      principal: telefono.principal === true,
    })
  }
}

async function reemplazarDatosLaborales(conexion, clienteId, laboral) {
  await conexion.query('DELETE FROM clientes_laborales WHERE cliente_id = $1', [clienteId])
  await insertar(conexion, 'clientes_laborales', {
    cliente_id: clienteId,
    empresa: laboral.empresa,
    cargo_ocupacion: laboral.cargo,
    tiempo_laborando: laboral.tiempo,
    sueldo: Number(laboral.sueldo),
    telefono_empresa: laboral.telefono,
    direccion_empresa: laboral.direccion,
  })
}

async function reemplazarFamiliares(conexion, clienteId, familiares) {
  await conexion.query('DELETE FROM clientes_familiares WHERE cliente_id = $1', [clienteId])

  const conDatos = familiares.filter((familiar) => familiar.nombre)
  for (const familiar of conDatos) {
    await insertar(conexion, 'clientes_familiares', {
      cliente_id: clienteId,
      tipo: familiar.tipo,
      nombre: familiar.nombre,
      parentesco: familiar.parentesco,
      telefono: familiar.telefono,
      direccion: familiar.direccion ?? '',
    })
  }
}

async function reemplazarReferencias(conexion, clienteId, referencias) {
  await conexion.query('DELETE FROM clientes_referencias WHERE cliente_id = $1', [clienteId])

  for (const referencia of referencias) {
    await insertar(conexion, 'clientes_referencias', {
      cliente_id: clienteId,
      nombre: referencia.nombre,
      telefono: referencia.telefono,
    })
  }
}

async function asignarGarante(conexion, clienteId, garanteId) {
  if (clienteId === garanteId) throw new ErrorDeSolicitud('El garante no puede ser el mismo cliente.')

  const { rows } = await conexion.query(
    'SELECT garante_id FROM clientes_garantes WHERE cliente_id = $1 ORDER BY id DESC LIMIT 1',
    [clienteId],
  )
  const yaEsSuGarante = rows.length > 0 && rows[0].garante_id === garanteId
  if (yaEsSuGarante) return

  await insertar(conexion, 'clientes_garantes', { cliente_id: clienteId, garante_id: garanteId })
}
