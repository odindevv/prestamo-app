import { CampoSelect, CampoTexto } from '../../components/Campo'
import { MASCARA_TELEFONO, OPCIONES_DOCUMENTO, TIPOS_DOCUMENTO } from '../../lib/documentos'
import { NACIONALIDADES } from './modelos'

export default function DatosGarante({
  garante,
  errores,
  cambiar,
  cambiarTipoDocumento,
  cambiarDocumento,
  alSalirDelDocumento,
}) {
  const mascara = TIPOS_DOCUMENTO[garante.tipoDocumento].mascara
  const yaExiste = garante.id !== null

  return (
    <div className="rejilla">
      <p className="nota ancho-4">
        {yaExiste
          ? 'Este garante ya existe en el sistema. Sus datos se muestran en modo de solo lectura.'
          : 'Digite el documento del garante. Si ya existe en el sistema, sus datos se llenan automáticamente.'}
      </p>

      <CampoSelect
        etiqueta="Tipo de documento"
        requerido
        valor={garante.tipoDocumento}
        opciones={OPCIONES_DOCUMENTO}
        onCambiar={cambiarTipoDocumento}
      />
      <CampoTexto
        etiqueta="Documento del garante"
        requerido
        mascara={mascara}
        valor={garante.numeroDocumento}
        error={errores['garante.numeroDocumento']}
        onCambiar={cambiarDocumento}
        onBlur={alSalirDelDocumento}
      />
      <CampoTexto
        etiqueta="Nombres"
        requerido
        disabled={yaExiste}
        valor={garante.nombres}
        error={errores['garante.nombres']}
        onCambiar={(valor) => cambiar('nombres', valor)}
      />
      <CampoTexto
        etiqueta="Apellidos"
        requerido
        disabled={yaExiste}
        valor={garante.apellidos}
        error={errores['garante.apellidos']}
        onCambiar={(valor) => cambiar('apellidos', valor)}
      />

      <CampoSelect
        etiqueta="Nacionalidad"
        requerido
        disabled={yaExiste}
        valor={garante.nacionalidad}
        opciones={NACIONALIDADES}
        onCambiar={(valor) => cambiar('nacionalidad', valor)}
      />
      <CampoTexto
        etiqueta="Teléfono"
        requerido
        disabled={yaExiste}
        mascara={MASCARA_TELEFONO}
        valor={garante.telefono}
        error={errores['garante.telefono']}
        onCambiar={(valor) => cambiar('telefono', valor)}
      />
      <CampoTexto
        etiqueta="Correo electrónico"
        ancho={2}
        tipo="email"
        disabled={yaExiste}
        valor={garante.correo}
        error={errores['garante.correo']}
        onCambiar={(valor) => cambiar('correo', valor)}
      />

      <CampoTexto
        etiqueta="Dirección"
        requerido
        ancho={2}
        disabled={yaExiste}
        valor={garante.direccion}
        error={errores['garante.direccion']}
        onCambiar={(valor) => cambiar('direccion', valor)}
      />
      <CampoTexto
        etiqueta="Referencias de la dirección"
        ancho={2}
        disabled={yaExiste}
        valor={garante.referenciaDireccion}
        onCambiar={(valor) => cambiar('referenciaDireccion', valor)}
      />

      <CampoTexto
        etiqueta="Empresa"
        requerido
        ancho={2}
        disabled={yaExiste}
        valor={garante.empresa}
        error={errores['garante.empresa']}
        onCambiar={(valor) => cambiar('empresa', valor)}
      />
      <CampoTexto
        etiqueta="Ocupación o cargo"
        requerido
        disabled={yaExiste}
        valor={garante.cargo}
        error={errores['garante.cargo']}
        onCambiar={(valor) => cambiar('cargo', valor)}
      />
      <CampoTexto
        etiqueta="Sueldo (RD$)"
        tipo="number"
        min="0"
        disabled={yaExiste}
        valor={garante.sueldo}
        onCambiar={(valor) => cambiar('sueldo', valor)}
      />
    </div>
  )
}
