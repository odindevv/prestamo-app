import { useState } from 'react'
import { buscarPersona } from '../api/clientes'
import { useDb } from '../api/db'
import { limiteDisponible } from '../api/prestamos'
import { MAXIMO_A_RENOVAR, procesarRenovacion } from '../api/renovaciones'
import { useAviso } from '../components/Avisos'
import { BarraDeAcciones, Dato, Grupo } from '../components/Basicos'
import FichaCliente from '../components/FichaCliente'
import ModalConsulta from '../components/ModalConsulta'
import PrestamoForm from '../components/PrestamoForm'
import SinSeleccion from '../components/SinSeleccion'
import { COLUMNAS_CLIENTE } from '../components/columnas'
import { usePrestamoForm } from '../hooks/usePrestamoForm'
import { dinero, redondear, sumar } from '../lib/formato'
import PrestamosARenovar from './renovacion/PrestamosARenovar'

export default function Renovacion() {
  const db = useDb()
  const avisar = useAviso()
  const [clienteId, setClienteId] = useState(null)
  const [bases, setBases] = useState({})
  const [consultaAbierta, setConsultaAbierta] = useState(false)
  const [resultado, setResultado] = useState(null)

  const cliente = buscarPersona(clienteId)
  const clientesActivos = db.personas.filter((persona) => persona.esCliente && persona.estado === 'Activo')
  const prestamosActivos = db.prestamos.filter(
    (prestamo) => prestamo.clienteId === clienteId && prestamo.estado === 'Activo',
  )
  const seleccionados = prestamosActivos.filter((prestamo) => bases[prestamo.id] !== undefined)
  const haySeleccion = seleccionados.length > 0

  const totalACancelar = sumar(seleccionados, (prestamo) => prestamo.saldos[bases[prestamo.id]])
  const idsSeleccionados = seleccionados.map((prestamo) => prestamo.id)
  const disponible = cliente ? limiteDisponible(cliente.id, idsSeleccionados) : null
  const formulario = usePrestamoForm(disponible, haySeleccion ? totalACancelar : null)
  const desembolsoFinal = formulario.tabla ? redondear(formulario.tabla.desembolso - totalACancelar) : null

  function elegirCliente(elegido) {
    setClienteId(elegido.id)
    setBases({})
    setResultado(null)
    formulario.limpiar()
  }

  function marcar(prestamo) {
    const nuevasBases = { ...bases }

    if (nuevasBases[prestamo.id] !== undefined) {
      delete nuevasBases[prestamo.id]
    } else if (seleccionados.length === MAXIMO_A_RENOVAR) {
      avisar(`Solo se pueden renovar ${MAXIMO_A_RENOVAR} préstamos a la vez.`, 'error')
      return
    } else {
      nuevasBases[prestamo.id] = 'fecha'
    }

    setBases(nuevasBases)
    formulario.descartarCalculo()
  }

  function cambiarBase(prestamo, base) {
    setBases({ ...bases, [prestamo.id]: base })
    formulario.descartarCalculo()
  }

  async function procesar() {
    const seleccion = seleccionados.map((prestamo) => ({ prestamoId: prestamo.id, base: bases[prestamo.id] }))

    try {
      const renovacion = await procesarRenovacion(clienteId, seleccion, formulario.parametros)
      avisar(`Renovación procesada. Nuevo préstamo ${renovacion.numeroPrestamoNuevo}.`)
      setResultado(renovacion)
      setBases({})
      formulario.limpiar()
    } catch (error) {
      avisar(error.message, 'error')
    }
  }

  return (
    <>
      <BarraDeAcciones titulo="Renovación de préstamos">
        <button
          type="button"
          className="boton boton-principal"
          disabled={!haySeleccion || !formulario.tabla}
          onClick={procesar}
        >
          Procesar renovación
        </button>
      </BarraDeAcciones>

      {cliente ? (
        <FichaCliente cliente={cliente} disponible={disponible} onCambiar={() => setConsultaAbierta(true)} />
      ) : (
        <SinSeleccion
          titulo="Cliente"
          mensaje="Para renovar es indispensable seleccionar primero el cliente."
          textoBoton="Seleccionar cliente"
          onSeleccionar={() => setConsultaAbierta(true)}
        />
      )}

      {resultado && (
        <Grupo titulo="Renovación completada">
          <div className="datos">
            <Dato etiqueta="Nuevo préstamo" valor={resultado.numeroPrestamoNuevo} />
            <Dato etiqueta="Saldos cancelados" valor={dinero(resultado.totalSaldoCancelado)} />
            <Dato etiqueta="Desembolso final" valor={dinero(resultado.desembolsoFinal)} resaltado="principal" />
            <Dato etiqueta="Recibos generados" valor={resultado.detalle.length} />
          </div>
        </Grupo>
      )}

      {cliente && (
        <Grupo titulo={`Préstamos activos del cliente (máximo ${MAXIMO_A_RENOVAR})`}>
          {prestamosActivos.length === 0 ? (
            <p className="nota">El cliente no tiene préstamos activos para renovar.</p>
          ) : (
            <PrestamosARenovar
              prestamos={prestamosActivos}
              bases={bases}
              onMarcar={marcar}
              onCambiarBase={cambiarBase}
            />
          )}

          {haySeleccion && (
            <div className="datos">
              <Dato
                etiqueta="Desembolso del nuevo préstamo"
                valor={formulario.tabla ? dinero(formulario.tabla.desembolso) : 'Sin calcular'}
              />
              <Dato etiqueta="Saldos a cancelar" valor={dinero(totalACancelar)} />
              <Dato
                etiqueta="Desembolso final"
                valor={desembolsoFinal === null ? 'Sin calcular' : dinero(desembolsoFinal)}
                resaltado="principal"
              />
            </div>
          )}
        </Grupo>
      )}

      <PrestamoForm formulario={formulario} bloqueado={!haySeleccion} limite={disponible} />

      {consultaAbierta && (
        <ModalConsulta
          titulo="Consulta de clientes"
          columnas={COLUMNAS_CLIENTE}
          filas={clientesActivos}
          onSeleccionar={elegirCliente}
          onCerrar={() => setConsultaAbierta(false)}
        />
      )}
    </>
  )
}
