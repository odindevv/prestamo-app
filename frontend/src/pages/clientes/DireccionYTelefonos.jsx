import { CampoSelect, CampoTexto } from '../../components/Campo'
import { MASCARA_TELEFONO } from '../../lib/documentos'
import { TIPOS_TELEFONO } from './modelos'

export default function DireccionYTelefonos({ cliente, errores, cambiar, cambiarFila }) {
  function agregarTelefono() {
    cambiar('telefonos', [...cliente.telefonos, { tipo: 'Casa', numero: '', principal: false }])
  }

  function quitarTelefono(indice) {
    const restantes = cliente.telefonos.filter((telefono, posicion) => posicion !== indice)
    const hayPrincipal = restantes.some((telefono) => telefono.principal)
    if (!hayPrincipal) restantes[0] = { ...restantes[0], principal: true }
    cambiar('telefonos', restantes)
  }

  function marcarPrincipal(indice) {
    const telefonos = cliente.telefonos.map((telefono, posicion) => ({ ...telefono, principal: posicion === indice }))
    cambiar('telefonos', telefonos)
  }

  return (
    <>
      <div className="rejilla">
        <CampoTexto
          etiqueta="Dirección donde vive"
          requerido
          ancho={2}
          valor={cliente.direccion}
          error={errores.direccion}
          onCambiar={(valor) => cambiar('direccion', valor)}
        />
        <CampoTexto
          etiqueta="Referencias de la dirección"
          requerido
          ancho={2}
          ayuda="Punto de referencia e indicaciones para llegar."
          valor={cliente.referenciaDireccion}
          error={errores.referenciaDireccion}
          onCambiar={(valor) => cambiar('referenciaDireccion', valor)}
        />
      </div>

      <h3 className="subtitulo">Teléfonos</h3>
      {cliente.telefonos.map((telefono, indice) => (
        <div className="fila-telefono" key={indice}>
          <CampoSelect
            etiqueta="Tipo"
            valor={telefono.tipo}
            opciones={TIPOS_TELEFONO}
            onCambiar={(valor) => cambiarFila('telefonos', indice, 'tipo', valor)}
          />
          <CampoTexto
            etiqueta="Número"
            requerido
            mascara={MASCARA_TELEFONO}
            valor={telefono.numero}
            error={errores[`telefonos.${indice}.numero`]}
            onCambiar={(valor) => cambiarFila('telefonos', indice, 'numero', valor)}
          />
          <label className="opcion">
            <input
              type="radio"
              name="telefonoPrincipal"
              checked={telefono.principal}
              onChange={() => marcarPrincipal(indice)}
            />
            Principal
          </label>
          <button
            type="button"
            className="boton"
            disabled={cliente.telefonos.length === 1}
            onClick={() => quitarTelefono(indice)}
          >
            Quitar
          </button>
        </div>
      ))}
      <button type="button" className="boton" onClick={agregarTelefono}>
        Agregar teléfono
      </button>
    </>
  )
}
