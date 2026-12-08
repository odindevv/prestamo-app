import { createContext, useContext, useState } from 'react'

const AvisosContext = createContext(null)
const DURACION_MS = 4000
let siguienteId = 1

export function useAviso() {
  return useContext(AvisosContext)
}

export function ProveedorAvisos({ children }) {
  const [avisos, setAvisos] = useState([])

  function avisar(texto, tipo = 'exito') {
    const id = siguienteId++
    setAvisos((actuales) => [...actuales, { id, texto, tipo }])
    setTimeout(() => {
      setAvisos((actuales) => actuales.filter((aviso) => aviso.id !== id))
    }, DURACION_MS)
  }

  return (
    <AvisosContext.Provider value={avisar}>
      {children}
      <div className="avisos">
        {avisos.map((aviso) => (
          <div key={aviso.id} className={`aviso aviso-${aviso.tipo}`}>
            {aviso.texto}
          </div>
        ))}
      </div>
    </AvisosContext.Provider>
  )
}
