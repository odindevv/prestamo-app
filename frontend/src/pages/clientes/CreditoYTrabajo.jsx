import { CampoSelect, CampoTexto } from '../../components/Campo'
import { MASCARA_TELEFONO } from '../../lib/documentos'
import { CLASIFICACIONES } from './modelos'

export default function CreditoYTrabajo({ cliente, errores, cambiar, cambiarLaboral }) {
  const laboral = cliente.laboral

  return (
    <>
      <div className="rejilla">
        <CampoTexto
          etiqueta="Límite de crédito (RD$)"
          requerido
          tipo="number"
          min="0"
          valor={cliente.limiteCredito}
          error={errores.limiteCredito}
          onCambiar={(valor) => cambiar('limiteCredito', valor)}
        />
        <CampoSelect
          etiqueta="Clasificación"
          valor={cliente.clasificacion}
          opciones={CLASIFICACIONES}
          onCambiar={(valor) => cambiar('clasificacion', valor)}
        />
      </div>

      <h3 className="subtitulo">Datos laborales</h3>
      <div className="rejilla">
        <CampoTexto
          etiqueta="Empresa"
          requerido
          ancho={2}
          valor={laboral.empresa}
          error={errores['laboral.empresa']}
          onCambiar={(valor) => cambiarLaboral('empresa', valor)}
        />
        <CampoTexto
          etiqueta="Ocupación o cargo"
          requerido
          valor={laboral.cargo}
          error={errores['laboral.cargo']}
          onCambiar={(valor) => cambiarLaboral('cargo', valor)}
        />
        <CampoTexto
          etiqueta="Tiempo laborando"
          requerido
          valor={laboral.tiempo}
          error={errores['laboral.tiempo']}
          onCambiar={(valor) => cambiarLaboral('tiempo', valor)}
        />
        <CampoTexto
          etiqueta="Sueldo (RD$)"
          requerido
          tipo="number"
          min="0"
          valor={laboral.sueldo}
          error={errores['laboral.sueldo']}
          onCambiar={(valor) => cambiarLaboral('sueldo', valor)}
        />
        <CampoTexto
          etiqueta="Teléfono del trabajo"
          requerido
          mascara={MASCARA_TELEFONO}
          valor={laboral.telefono}
          error={errores['laboral.telefono']}
          onCambiar={(valor) => cambiarLaboral('telefono', valor)}
        />
        <CampoTexto
          etiqueta="Dirección del trabajo"
          requerido
          ancho={2}
          valor={laboral.direccion}
          error={errores['laboral.direccion']}
          onCambiar={(valor) => cambiarLaboral('direccion', valor)}
        />
      </div>
    </>
  )
}
