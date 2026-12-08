import { buscarPersona, nombreCompleto, telefonoPrincipal } from '../api/clientes'
import { dinero } from '../lib/formato'
import { Dato, Grupo } from './Basicos'

export default function FichaCliente({ cliente, disponible, onCambiar }) {
  const garante = buscarPersona(cliente.garanteId)

  return (
    <Grupo titulo="Cliente">
      <div className="datos">
        <Dato etiqueta="Nombre" valor={nombreCompleto(cliente)} />
        <Dato etiqueta="Documento" valor={cliente.numeroDocumento} />
        <Dato etiqueta="Teléfono" valor={telefonoPrincipal(cliente)} />
        <Dato etiqueta="Garante" valor={nombreCompleto(garante)} />
        <Dato etiqueta="Clasificación" valor={cliente.clasificacion} />
        <Dato etiqueta="Límite de crédito" valor={dinero(cliente.limiteCredito)} />
        <Dato etiqueta="Disponible" valor={dinero(disponible)} resaltado="principal" />
      </div>
      <div className="pie-grupo">
        <button type="button" className="boton" onClick={onCambiar}>
          Cambiar cliente
        </button>
      </div>
    </Grupo>
  )
}
