import { CampoTexto } from '../../components/Campo'
import { MASCARA_TELEFONO } from '../../lib/documentos'

export default function Referencias({ cliente, errores, cambiarFila }) {
  return (
    <>
      {cliente.referencias.map((referencia, indice) => (
        <div className="rejilla" key={indice}>
          <CampoTexto
            etiqueta={`Nombre de la referencia ${indice + 1}`}
            requerido
            ancho={2}
            valor={referencia.nombre}
            error={errores[`referencias.${indice}.nombre`]}
            onCambiar={(valor) => cambiarFila('referencias', indice, 'nombre', valor)}
          />
          <CampoTexto
            etiqueta="Teléfono"
            requerido
            mascara={MASCARA_TELEFONO}
            valor={referencia.telefono}
            error={errores[`referencias.${indice}.telefono`]}
            onCambiar={(valor) => cambiarFila('referencias', indice, 'telefono', valor)}
          />
        </div>
      ))}
    </>
  )
}
