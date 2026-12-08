import { useState } from 'react'
import { useDb } from '../api/db'
import { guardarTipoPrestamo } from '../api/tiposPrestamo'
import { useAviso } from '../components/Avisos'
import { BarraDeAcciones, Estado, Grupo } from '../components/Basicos'
import { CampoSelect, CampoTexto } from '../components/Campo'
import ModalConsulta from '../components/ModalConsulta'
import { COLUMNAS_TIPO_PRESTAMO } from '../components/columnas'

const TIPO_VACIO = { id: null, nombre: '', descripcion: '', estado: 'Activo' }

export default function TiposPrestamo() {
  const db = useDb()
  const avisar = useAviso()
  const [tipo, setTipo] = useState(TIPO_VACIO)
  const [error, setError] = useState('')
  const [consultaAbierta, setConsultaAbierta] = useState(false)

  function cambiar(campo, valor) {
    setTipo({ ...tipo, [campo]: valor })
    setError('')
  }

  function cargar(tipoElegido) {
    setTipo({ ...tipoElegido })
    setError('')
  }

  async function guardar() {
    if (tipo.nombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 letras.')
      return
    }

    try {
      const guardado = await guardarTipoPrestamo(tipo)
      avisar(`Tipo de préstamo "${guardado.nombre}" guardado.`)
      cargar(TIPO_VACIO)
    } catch (errorAlGuardar) {
      setError(errorAlGuardar.message)
    }
  }

  return (
    <>
      <BarraDeAcciones titulo="Tipos de préstamo">
        <button type="button" className="boton" onClick={() => cargar(TIPO_VACIO)}>
          Nuevo
        </button>
        <button type="button" className="boton" onClick={() => setConsultaAbierta(true)}>
          Modificar
        </button>
        <button type="button" className="boton boton-principal" onClick={guardar}>
          Guardar
        </button>
      </BarraDeAcciones>

      <Grupo titulo={tipo.id === null ? 'Nuevo tipo' : `Modificando: ${tipo.nombre}`}>
        <div className="rejilla">
          <CampoTexto
            etiqueta="Nombre"
            requerido
            valor={tipo.nombre}
            error={error}
            onCambiar={(valor) => cambiar('nombre', valor)}
          />
          <CampoTexto
            etiqueta="Descripción"
            ancho={2}
            valor={tipo.descripcion}
            onCambiar={(valor) => cambiar('descripcion', valor)}
          />
          <CampoSelect
            etiqueta="Estado"
            valor={tipo.estado}
            opciones={['Activo', 'Inactivo']}
            onCambiar={(valor) => cambiar('estado', valor)}
          />
        </div>
      </Grupo>

      <Grupo titulo="Tipos registrados">
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {db.tiposPrestamo.map((registrado) => (
                <tr key={registrado.id}>
                  <td>{registrado.nombre}</td>
                  <td>{registrado.descripcion}</td>
                  <td>
                    <Estado valor={registrado.estado} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Grupo>

      {consultaAbierta && (
        <ModalConsulta
          titulo="Consulta de tipos de préstamo"
          columnas={COLUMNAS_TIPO_PRESTAMO}
          filas={db.tiposPrestamo}
          onSeleccionar={cargar}
          onCerrar={() => setConsultaAbierta(false)}
        />
      )}
    </>
  )
}
