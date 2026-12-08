import { CampoSelect, CampoTexto } from '../../components/Campo'
import { OPCIONES_DOCUMENTO, TIPOS_DOCUMENTO } from '../../lib/documentos'
import { hoy } from '../../lib/formato'
import { ESTADOS, ESTADOS_CIVILES, NACIONALIDADES } from './modelos'

export default function DatosGenerales({ cliente, errores, cambiar, alSalirDelDocumento }) {
  const mascara = TIPOS_DOCUMENTO[cliente.tipoDocumento].mascara

  function cambiarTipoDocumento(tipo) {
    cambiar('tipoDocumento', tipo)
    cambiar('numeroDocumento', '')
  }

  return (
    <div className="rejilla">
      <CampoSelect
        etiqueta="Tipo de documento"
        requerido
        valor={cliente.tipoDocumento}
        opciones={OPCIONES_DOCUMENTO}
        disabled={cliente.id !== null}
        onCambiar={cambiarTipoDocumento}
      />
      <CampoTexto
        etiqueta="Número de documento"
        requerido
        mascara={mascara}
        valor={cliente.numeroDocumento}
        error={errores.numeroDocumento}
        onCambiar={(valor) => cambiar('numeroDocumento', valor)}
        onBlur={alSalirDelDocumento}
      />
      <CampoTexto
        etiqueta="Nombres"
        requerido
        valor={cliente.nombres}
        error={errores.nombres}
        onCambiar={(valor) => cambiar('nombres', valor)}
      />
      <CampoTexto
        etiqueta="Apellidos"
        requerido
        valor={cliente.apellidos}
        error={errores.apellidos}
        onCambiar={(valor) => cambiar('apellidos', valor)}
      />

      <CampoSelect
        etiqueta="Nacionalidad"
        requerido
        valor={cliente.nacionalidad}
        opciones={NACIONALIDADES}
        onCambiar={(valor) => cambiar('nacionalidad', valor)}
      />
      <CampoTexto
        etiqueta="Fecha de nacimiento"
        requerido
        tipo="date"
        max={hoy()}
        valor={cliente.fechaNacimiento}
        error={errores.fechaNacimiento}
        onCambiar={(valor) => cambiar('fechaNacimiento', valor)}
      />
      <CampoSelect
        etiqueta="Estado civil"
        requerido
        valor={cliente.estadoCivil}
        opciones={ESTADOS_CIVILES}
        onCambiar={(valor) => cambiar('estadoCivil', valor)}
      />
      <CampoTexto
        etiqueta="Correo electrónico"
        tipo="email"
        valor={cliente.correo}
        error={errores.correo}
        onCambiar={(valor) => cambiar('correo', valor)}
      />

      <CampoSelect
        etiqueta="Estado"
        valor={cliente.estado}
        opciones={ESTADOS}
        onCambiar={(valor) => cambiar('estado', valor)}
      />
    </div>
  )
}
