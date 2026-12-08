import { CampoTexto } from '../../components/Campo'
import { MASCARA_TELEFONO } from '../../lib/documentos'

const TITULOS = {
  Cercano: 'Familiar cercano',
  'No convive': 'Familiar que no vive con el cliente',
}

export default function Familiares({ cliente, errores, cambiarFila }) {
  return (
    <>
      <p className="nota">Esta sección es opcional.</p>
      {cliente.familiares.map((familiar, indice) => (
        <div key={familiar.tipo}>
          <h3 className="subtitulo">{TITULOS[familiar.tipo]}</h3>
          <div className="rejilla">
            <CampoTexto
              etiqueta="Nombre"
              valor={familiar.nombre}
              error={errores[`familiares.${indice}.nombre`]}
              onCambiar={(valor) => cambiarFila('familiares', indice, 'nombre', valor)}
            />
            <CampoTexto
              etiqueta="Parentesco"
              valor={familiar.parentesco}
              error={errores[`familiares.${indice}.parentesco`]}
              onCambiar={(valor) => cambiarFila('familiares', indice, 'parentesco', valor)}
            />
            <CampoTexto
              etiqueta="Teléfono"
              mascara={MASCARA_TELEFONO}
              valor={familiar.telefono}
              error={errores[`familiares.${indice}.telefono`]}
              onCambiar={(valor) => cambiarFila('familiares', indice, 'telefono', valor)}
            />
            <CampoTexto
              etiqueta="Dirección"
              valor={familiar.direccion}
              onCambiar={(valor) => cambiarFila('familiares', indice, 'direccion', valor)}
            />
          </div>
        </div>
      ))}
    </>
  )
}
