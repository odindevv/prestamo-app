import { useState } from 'react'
import { Estado } from './Basicos'
import Modal from './Modal'

export default function ModalConsulta({ titulo, columnas, filas, onSeleccionar, onCerrar }) {
  const [busqueda, setBusqueda] = useState('')
  const [idMarcado, setIdMarcado] = useState(null)

  const texto = busqueda.trim().toLowerCase()
  const filasVisibles = filas.filter((fila) =>
    columnas.some((columna) => String(columna.valor(fila)).toLowerCase().includes(texto)),
  )
  const filaMarcada = filasVisibles.find((fila) => fila.id === idMarcado)

  function seleccionar(fila) {
    onSeleccionar(fila)
    onCerrar()
  }

  const botones = (
    <>
      <button type="button" className="boton" onClick={onCerrar}>
        Cancelar
      </button>
      <button
        type="button"
        className="boton boton-principal"
        disabled={!filaMarcada}
        onClick={() => seleccionar(filaMarcada)}
      >
        Seleccionar
      </button>
    </>
  )

  return (
    <Modal titulo={titulo} onCerrar={onCerrar} pie={botones} ancho={860}>
      <div className="buscador">
        <label htmlFor="busqueda">Buscar:</label>
        <input id="busqueda" autoFocus value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
      </div>

      <div className="tabla-contenedor tabla-con-scroll">
        <table className="tabla tabla-seleccionable">
          <thead>
            <tr>
              {columnas.map((columna) => (
                <th key={columna.titulo}>{columna.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filasVisibles.map((fila) => (
              <tr
                key={fila.id}
                className={fila.id === idMarcado ? 'fila-marcada' : ''}
                onClick={() => setIdMarcado(fila.id)}
                onDoubleClick={() => seleccionar(fila)}
              >
                {columnas.map((columna) => (
                  <td key={columna.titulo} className={columna.numerica ? 'numero' : ''}>
                    {columna.esEstado ? <Estado valor={columna.valor(fila)} /> : columna.valor(fila)}
                  </td>
                ))}
              </tr>
            ))}
            {filasVisibles.length === 0 && (
              <tr>
                <td colSpan={columnas.length} className="sin-datos">
                  No se encontraron registros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="nota">Doble clic sobre una fila, o un clic y luego el botón Seleccionar.</p>
    </Modal>
  )
}
