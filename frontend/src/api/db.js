import { useEffect, useState } from 'react'

export const USUARIO = 'admin'

export const db = {
  personas: [],
  tiposPrestamo: [],
  prestamos: [],
  recibos: [],
}

const oyentes = []

export function notificarCambio() {
  oyentes.forEach((oyente) => oyente())
}

export function useDb() {
  const [, setVersion] = useState(0)

  useEffect(() => {
    const oyente = () => setVersion((version) => version + 1)
    oyentes.push(oyente)
    return () => {
      oyentes.splice(oyentes.indexOf(oyente), 1)
    }
  }, [])

  return db
}
