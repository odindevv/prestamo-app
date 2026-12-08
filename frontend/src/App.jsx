import { NavLink, Route, Routes } from 'react-router-dom'
import { USUARIO } from './api/db'
import Apertura from './pages/Apertura'
import Clientes from './pages/Clientes'
import Inicio from './pages/Inicio'
import Recibos from './pages/Recibos'
import Renovacion from './pages/Renovacion'
import TiposPrestamo from './pages/TiposPrestamo'

const MENU = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/clientes', texto: 'Clientes' },
  { ruta: '/tipos-prestamo', texto: 'Tipos de préstamo' },
  { ruta: '/apertura', texto: 'Apertura de préstamos' },
  { ruta: '/recibos', texto: 'Recibo de ingresos' },
  { ruta: '/renovacion', texto: 'Renovación' },
]

export default function App() {
  return (
    <div className="aplicacion">
      <header className="encabezado">
        <strong>Sistema de Gestión de Préstamos</strong>
        <span>Usuario: {USUARIO}</span>
      </header>

      <nav className="menu">
        {MENU.map((opcion) => (
          <NavLink key={opcion.ruta} to={opcion.ruta} end={opcion.ruta === '/'}>
            {opcion.texto}
          </NavLink>
        ))}
      </nav>

      <main className="contenido">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/tipos-prestamo" element={<TiposPrestamo />} />
          <Route path="/apertura" element={<Apertura />} />
          <Route path="/recibos" element={<Recibos />} />
          <Route path="/renovacion" element={<Renovacion />} />
        </Routes>
      </main>
    </div>
  )
}
