import { useState } from 'react'
import { guardarTipoPrestamo } from '../api/tiposPrestamo'
import { CampoTexto } from './Campo'
import Modal from './Modal'

export default function ModalNuevoTipo({ onCreado, onCerrar }) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [error, setError] = useState('')

  async function crear() {
    if (nombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 letras.')
      return
    }

    try {
      const tipo = await guardarTipoPrestamo({ id: null, nombre, descripcion, estado: 'Activo' })
      onCreado(tipo)
      onCerrar()
    } catch (errorAlGuardar) {
      setError(errorAlGuardar.message)
    }
  }

  const botones = (
    <>
      <button type="button" className="boton" onClick={onCerrar}>
        Cancelar
      </button>
      <button type="button" className="boton boton-principal" onClick={crear}>
        Crear
      </button>
    </>
  )

  return (
    <Modal titulo="Nuevo tipo de préstamo" onCerrar={onCerrar} pie={botones} ancho={420}>
      <div className="rejilla rejilla-1">
        <CampoTexto etiqueta="Nombre" requerido autoFocus valor={nombre} error={error} onCambiar={setNombre} />
        <CampoTexto etiqueta="Descripción" valor={descripcion} onCambiar={setDescripcion} />
      </div>
    </Modal>
  )
}
