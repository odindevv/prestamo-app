import nodemailer from 'nodemailer'
import { CORREO } from '../config.js'
import { consultarPrestamos } from '../datos/prestamos.js'
import { consultarRecibos } from '../datos/recibos.js'
import { pool } from '../db.js'
import { ErrorDeSolicitud } from '../errores.js'
import { dinero, fechaCorta } from '../logica/formato.js'

const NOMBRES_DE_PAGO = {
  normal: 'Pago normal',
  abono_capital: 'Abono a capital',
  solo_mora: 'Gestión de mora',
  renovacion: 'Saldo por renovación',
}

const CONCEPTOS_DEL_RECIBO = [
  { clave: 'mora', nombre: 'Mora' },
  { clave: 'interes', nombre: 'Interés' },
  { clave: 'seguro', nombre: 'Seguro' },
  { clave: 'gasto', nombre: 'Gasto de cierre' },
  { clave: 'capital', nombre: 'Capital' },
]

function fila(etiqueta, valor) {
  return `<tr><td style="padding:2px 16px 2px 0">${etiqueta}</td><td style="text-align:right">${valor}</td></tr>`
}

function contenidoDelRecibo(recibo, prestamo, nombreCliente) {
  const conceptos = CONCEPTOS_DEL_RECIBO.filter((concepto) => recibo.totales[concepto.clave] > 0)
    .map((concepto) => fila(concepto.nombre, dinero(recibo.totales[concepto.clave])))
    .join('')

  return `
    <h2>Recibo de ingreso ${recibo.numero}</h2>
    <table>
      ${fila('Fecha', fechaCorta(recibo.fecha))}
      ${fila('Cliente', nombreCliente)}
      ${fila('Préstamo', prestamo.numero)}
      ${fila('Tipo de pago', NOMBRES_DE_PAGO[recibo.tipoPago])}
      ${conceptos}
      ${fila('<b>Total recibido</b>', `<b>${dinero(recibo.montoRecibido)}</b>`)}
      ${fila('Balance restante', dinero(recibo.balancePosterior))}
    </table>
    <p>Cobrado por: ${recibo.usuario}</p>`
}

export async function enviarReciboPorCorreo(reciboId, correo) {
  if (CORREO.host === '' || CORREO.usuario === '') {
    throw new ErrorDeSolicitud('El envío de correos no está configurado en el servidor.', 503)
  }

  const [recibo] = await consultarRecibos(pool, 'WHERE r.id = $1', [reciboId])
  if (!recibo) throw new ErrorDeSolicitud('El recibo indicado no existe.', 404)

  const [prestamo] = await consultarPrestamos(pool, 'WHERE p.id = $1', [recibo.prestamoId])
  const { rows: clientes } = await pool.query('SELECT nombres, apellidos FROM clientes WHERE id = $1', [
    prestamo.clienteId,
  ])
  const nombreCliente = `${clientes[0].nombres} ${clientes[0].apellidos}`

  const transporte = nodemailer.createTransport({
    host: CORREO.host,
    port: CORREO.port,
    secure: CORREO.port === 465,
    auth: { user: CORREO.usuario, pass: CORREO.clave },
  })

  try {
    await transporte.sendMail({
      from: CORREO.remitente || CORREO.usuario,
      to: correo,
      subject: `Recibo de ingreso ${recibo.numero}`,
      html: contenidoDelRecibo(recibo, prestamo, nombreCliente),
    })
  } catch {
    throw new ErrorDeSolicitud('No se pudo enviar el correo. Revise la configuración del servidor de correo.', 502)
  }
}
