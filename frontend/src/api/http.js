export async function pedir(metodo, ruta, cuerpo) {
  const respuesta = await fetch('/api' + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  })

  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) throw new Error(datos?.mensaje ?? 'No se pudo conectar con el servidor.')
  return datos
}
