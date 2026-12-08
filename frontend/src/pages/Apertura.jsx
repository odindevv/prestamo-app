import { useState } from 'react'
import { buscarPersona, nombreCompleto } from '../api/clientes'
import { useDb } from '../api/db'
import { crearPrestamo, limiteDisponible } from '../api/prestamos'
import { useAviso } from '../components/Avisos'
import { BarraDeAcciones } from '../components/Basicos'
import FichaCliente from '../components/FichaCliente'
import ModalConsulta from '../components/ModalConsulta'
import PrestamoForm from '../components/PrestamoForm'
import SinSeleccion from '../components/SinSeleccion'
import { COLUMNAS_CLIENTE } from '../components/columnas'
import { usePrestamoForm } from '../hooks/usePrestamoForm'

export default function Apertura() {
  const db = useDb()
  const avisar = useAviso()
  const [clienteId, setClienteId] = useState(null)
  const [consultaAbierta, setConsultaAbierta] = useState(false)

  const cliente = buscarPersona(clienteId)
  const disponible = cliente ? limiteDisponible(cliente.id) : null
  const formulario = usePrestamoForm(disponible)
  const clientesActivos = db.personas.filter((persona) => persona.esCliente && persona.estado === 'Activo')

  function limpiar() {
    formulario.limpiar()
    setClienteId(null)
  }

  async function guardar() {
    try {
      const prestamo = await crearPrestamo(cliente.id, formulario.parametros)
      avisar(`Préstamo ${prestamo.numero} guardado para ${nombreCompleto(cliente)}.`)
      limpiar()
    } catch (error) {
      avisar(error.message, 'error')
    }
  }

  return (
    <>
      <BarraDeAcciones titulo="Apertura de préstamos">
        <button type="button" className="boton" onClick={limpiar}>
          Limpiar
        </button>
        <button
          type="button"
          className="boton boton-principal"
          disabled={!cliente || !formulario.tabla}
          onClick={guardar}
        >
          Guardar
        </button>
      </BarraDeAcciones>

      {cliente ? (
        <FichaCliente cliente={cliente} disponible={disponible} onCambiar={() => setConsultaAbierta(true)} />
      ) : (
        <SinSeleccion
          titulo="Cliente"
          mensaje="Seleccione el cliente para habilitar los parámetros del préstamo."
          textoBoton="Seleccionar cliente"
          onSeleccionar={() => setConsultaAbierta(true)}
        />
      )}

      <PrestamoForm formulario={formulario} bloqueado={!cliente} limite={disponible} />

      {consultaAbierta && (
        <ModalConsulta
          titulo="Consulta de clientes"
          columnas={COLUMNAS_CLIENTE}
          filas={clientesActivos}
          onSeleccionar={(elegido) => setClienteId(elegido.id)}
          onCerrar={() => setConsultaAbierta(false)}
        />
      )}
    </>
  )
}
