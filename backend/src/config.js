import 'dotenv/config'

export const PUERTO = process.env.PUERTO ?? 3000
export const USUARIO_ID = 1

export const CONEXION = {
  url: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/prestamos',
  usarSsl: process.env.DB_SSL === 'true',
}

export const CORREO = {
  host: process.env.SMTP_HOST ?? '',
  port: Number(process.env.SMTP_PUERTO ?? 587),
  usuario: process.env.SMTP_USUARIO ?? '',
  clave: process.env.SMTP_CLAVE ?? '',
  remitente: process.env.SMTP_REMITENTE ?? '',
}
