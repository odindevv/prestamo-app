import { useState } from 'react'
import { buscarPersona, buscarPorDocumento, guardarCliente, nombreCompleto, telefonoPrincipal } from '../api/clientes'
import { useDb } from '../api/db'
import { useAviso } from '../components/Avisos'
import { BarraDeAcciones, Estado, Grupo, Pestanas } from '../components/Basicos'
import ModalConsulta from '../components/ModalConsulta'
import { COLUMNAS_CLIENTE } from '../components/columnas'
import { documentoValido } from '../lib/documentos'
import CreditoYTrabajo from './clientes/CreditoYTrabajo'
import DatosGarante from './clientes/DatosGarante'
import DatosGenerales from './clientes/DatosGenerales'
import DireccionYTelefonos from './clientes/DireccionYTelefonos'
import Familiares from './clientes/Familiares'
import Referencias from './clientes/Referencias'
import { clienteDesdePersona, clienteVacio, garanteDesdePersona, garanteVacio } from './clientes/modelos'
import { pestanaDelError, validarCliente } from './clientes/validarCliente'

const PESTANAS = [
  { id: 'generales', nombre: 'Datos generales' },
  { id: 'contacto', nombre: 'Dirección y teléfonos' },
  { id: 'credito', nombre: 'Crédito y trabajo' },
  { id: 'garante', nombre: 'Garante' },
  { id: 'familiares', nombre: 'Familiares' },
  { id: 'referencias', nombre: 'Referencias' },
]

export default function Clientes() {
  const db = useDb()
  const avisar = useAviso()
  const [cliente, setCliente] = useState(clienteVacio())
  const [garante, setGarante] = useState(garanteVacio())
  const [pestana, setPestana] = useState('generales')
  const [mostrarErrores, setMostrarErrores] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [consultaAbierta, setConsultaAbierta] = useState(false)

  const clientes = db.personas.filter((persona) => persona.esCliente)
  const errores = mostrarErrores ? validarCliente(cliente, garante) : {}

  const pestanasConErrores = PESTANAS.map((opcion) => ({
    ...opcion,
    errores: Object.keys(errores).filter((clave) => pestanaDelError(clave) === opcion.id).length,
  }))

  function cambiar(campo, valor) {
    setCliente((actual) => ({ ...actual, [campo]: valor }))
  }

  function cambiarLaboral(campo, valor) {
    setCliente((actual) => ({ ...actual, laboral: { ...actual.laboral, [campo]: valor } }))
  }

  function cambiarFila(lista, indice, campo, valor) {
    setCliente((actual) => {
      const filas = actual[lista].map((fila, posicion) => (posicion === indice ? { ...fila, [campo]: valor } : fila))
      return { ...actual, [lista]: filas }
    })
  }

  function cambiarGarante(campo, valor) {
    setGarante((actual) => ({ ...actual, [campo]: valor }))
  }

  function cambiarTipoDocumentoGarante(tipo) {
    setGarante({ ...garanteVacio(), tipoDocumento: tipo })
  }

  function cambiarDocumentoGarante(numeroDocumento) {
    if (garante.id !== null) {
      setGarante({ ...garanteVacio(), tipoDocumento: garante.tipoDocumento, numeroDocumento })
    } else {
      cambiarGarante('numeroDocumento', numeroDocumento)
    }
  }

  function nuevo() {
    setCliente(clienteVacio())
    setGarante(garanteVacio())
    setPestana('generales')
    setMostrarErrores(false)
    setMensaje('')
  }

  function cargar(persona) {
    setCliente(clienteDesdePersona(persona))
    setGarante(garanteDesdePersona(buscarPersona(persona.garanteId)))
    setPestana('generales')
    setMostrarErrores(false)
    setMensaje('')
  }

  async function consultarDocumento(numeroDocumento) {
    try {
      return await buscarPorDocumento(numeroDocumento)
    } catch (error) {
      avisar(error.message, 'error')
      return null
    }
  }

  async function buscarClientePorDocumento() {
    const esNuevo = cliente.id === null
    if (!esNuevo || !documentoValido(cliente.tipoDocumento, cliente.numeroDocumento)) return

    const persona = await consultarDocumento(cliente.numeroDocumento)
    if (!persona) return

    if (persona.esCliente) {
      setMensaje('Ese documento ya pertenece a un cliente. Use el botón Modificar para editarlo.')
      return
    }

    setCliente(clienteDesdePersona(persona))
    setMensaje(
      `${nombreCompleto(persona)} ya estaba registrado como garante. Se cargaron sus datos, complete los que falten.`,
    )
  }

  async function buscarGarantePorDocumento() {
    if (!documentoValido(garante.tipoDocumento, garante.numeroDocumento)) return

    if (garante.numeroDocumento === cliente.numeroDocumento) {
      setMensaje('El garante no puede tener el mismo documento del cliente.')
      return
    }

    const persona = await consultarDocumento(garante.numeroDocumento)
    if (persona) {
      setGarante(garanteDesdePersona(persona))
      setMensaje(`Garante encontrado: ${nombreCompleto(persona)}.`)
    } else {
      setMensaje('')
    }
  }

  async function guardar() {
    const clavesConError = Object.keys(validarCliente(cliente, garante))
    if (clavesConError.length > 0) {
      setMostrarErrores(true)
      setPestana(pestanaDelError(clavesConError[0]))
      avisar(`Hay ${clavesConError.length} campos por corregir.`, 'error')
      return
    }

    try {
      const guardado = await guardarCliente(cliente, garante)
      cargar(guardado)
      avisar(`Cliente ${nombreCompleto(guardado)} guardado.`)
    } catch (error) {
      avisar(error.message, 'error')
    }
  }

  return (
    <>
      <BarraDeAcciones titulo="Registro de clientes">
        <button type="button" className="boton" onClick={nuevo}>
          Nuevo
        </button>
        <button type="button" className="boton" onClick={() => setConsultaAbierta(true)}>
          Modificar
        </button>
        <button type="button" className="boton boton-principal" onClick={guardar}>
          Guardar
        </button>
      </BarraDeAcciones>

      <Grupo titulo={cliente.id === null ? 'Nuevo cliente' : `Cliente: ${nombreCompleto(cliente)}`}>
        {mensaje && <p className="mensaje">{mensaje}</p>}
        <Pestanas opciones={pestanasConErrores} activa={pestana} onCambiar={setPestana} />

        <div className="pestana-contenido">
          {pestana === 'generales' && (
            <DatosGenerales
              cliente={cliente}
              errores={errores}
              cambiar={cambiar}
              alSalirDelDocumento={buscarClientePorDocumento}
            />
          )}
          {pestana === 'contacto' && (
            <DireccionYTelefonos cliente={cliente} errores={errores} cambiar={cambiar} cambiarFila={cambiarFila} />
          )}
          {pestana === 'credito' && (
            <CreditoYTrabajo cliente={cliente} errores={errores} cambiar={cambiar} cambiarLaboral={cambiarLaboral} />
          )}
          {pestana === 'garante' && (
            <DatosGarante
              garante={garante}
              errores={errores}
              cambiar={cambiarGarante}
              cambiarTipoDocumento={cambiarTipoDocumentoGarante}
              cambiarDocumento={cambiarDocumentoGarante}
              alSalirDelDocumento={buscarGarantePorDocumento}
            />
          )}
          {pestana === 'familiares' && <Familiares cliente={cliente} errores={errores} cambiarFila={cambiarFila} />}
          {pestana === 'referencias' && <Referencias cliente={cliente} errores={errores} cambiarFila={cambiarFila} />}
        </div>
      </Grupo>

      <Grupo titulo="Clientes registrados">
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Documento</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Garante</th>
                <th>Clasificación</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((persona) => (
                <tr key={persona.id}>
                  <td>{persona.numeroDocumento}</td>
                  <td>{nombreCompleto(persona)}</td>
                  <td>{telefonoPrincipal(persona)}</td>
                  <td>{nombreCompleto(buscarPersona(persona.garanteId))}</td>
                  <td>{persona.clasificacion}</td>
                  <td>
                    <Estado valor={persona.estado} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Grupo>

      {consultaAbierta && (
        <ModalConsulta
          titulo="Consulta de clientes"
          columnas={COLUMNAS_CLIENTE}
          filas={clientes}
          onSeleccionar={cargar}
          onCerrar={() => setConsultaAbierta(false)}
        />
      )}
    </>
  )
}
