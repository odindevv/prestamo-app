import { Grupo } from './Basicos'

export default function SinSeleccion({ titulo, mensaje, textoBoton, onSeleccionar }) {
  return (
    <Grupo titulo={titulo}>
      <p className="nota">{mensaje}</p>
      <button type="button" className="boton boton-principal" onClick={onSeleccionar}>
        {textoBoton}
      </button>
    </Grupo>
  )
}
