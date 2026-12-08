import express from 'express'
import { PUERTO } from './config.js'
import { probarConexion } from './db.js'
import { manejarErrores } from './errores.js'
import rutasClientes from './rutas/clientes.js'
import rutasPrestamos from './rutas/prestamos.js'
import rutasRecibos from './rutas/recibos.js'
import rutasRenovaciones from './rutas/renovaciones.js'
import rutasTiposPrestamo from './rutas/tiposPrestamo.js'

const app = express()

app.use(express.json())
app.use('/api/clientes', rutasClientes)
app.use('/api/tipos-prestamo', rutasTiposPrestamo)
app.use('/api/prestamos', rutasPrestamos)
app.use('/api/recibos', rutasRecibos)
app.use('/api/renovaciones', rutasRenovaciones)
app.use(manejarErrores)

app.listen(PUERTO, () => {
  console.log(`Servidor iniciado en http://localhost:${PUERTO}`)
  probarConexion()
})
