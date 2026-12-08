import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { cargarClientes } from './api/clientes'
import { cargarRecibos } from './api/pagos'
import { cargarPrestamos } from './api/prestamos'
import { cargarTiposPrestamo } from './api/tiposPrestamo'
import { ProveedorAvisos } from './components/Avisos'
import './estilos.css'

const raiz = ReactDOM.createRoot(document.getElementById('root'))

async function iniciar() {
  try {
    await cargarClientes()
    await cargarTiposPrestamo()
    await cargarPrestamos()
    await cargarRecibos()
  } catch {
    raiz.render(
      <p className="mensaje">No se pudo conectar con el servidor. Verifique que el backend esté encendido.</p>,
    )
    return
  }

  raiz.render(
    <React.StrictMode>
      <BrowserRouter>
        <ProveedorAvisos>
          <App />
        </ProveedorAvisos>
      </BrowserRouter>
    </React.StrictMode>,
  )
}

iniciar()
