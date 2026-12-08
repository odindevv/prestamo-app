import { buscarPersona, nombreCompleto } from '../api/clientes'
import { useDb } from '../api/db'
import { BarraDeAcciones, Dato, Estado, Grupo } from '../components/Basicos'
import { dinero, fechaCorta, sumar } from '../lib/formato'

export default function Inicio() {
  const db = useDb()

  const clientesActivos = db.personas.filter((persona) => persona.esCliente && persona.estado === 'Activo')
  const prestamosActivos = db.prestamos.filter((prestamo) => prestamo.estado === 'Activo')
  const cuotasVencidas = prestamosActivos
    .flatMap((prestamo) => prestamo.cuotas)
    .filter((cuota) => cuota.estado === 'Vencida')

  function nombreDelTipo(prestamo) {
    return db.tiposPrestamo.find((tipo) => tipo.id === prestamo.tipoPrestamoId).nombre
  }

  return (
    <>
      <BarraDeAcciones titulo="Inicio" />

      <Grupo titulo="Resumen">
        <div className="datos">
          <Dato etiqueta="Clientes activos" valor={clientesActivos.length} />
          <Dato etiqueta="Préstamos activos" valor={prestamosActivos.length} />
          <Dato
            etiqueta="Capital por cobrar"
            valor={dinero(sumar(prestamosActivos, (prestamo) => prestamo.capitalPendiente))}
          />
          <Dato etiqueta="Cuotas vencidas" valor={cuotasVencidas.length} />
          <Dato
            etiqueta="Mora por cobrar"
            valor={dinero(sumar(prestamosActivos, (prestamo) => prestamo.moraPendiente))}
          />
        </div>
      </Grupo>

      <Grupo titulo="Préstamos">
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Tipo</th>
                <th>Apertura</th>
                <th>Monto</th>
                <th>Capital pendiente</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {db.prestamos.map((prestamo) => (
                <tr key={prestamo.id}>
                  <td>{prestamo.numero}</td>
                  <td>{nombreCompleto(buscarPersona(prestamo.clienteId))}</td>
                  <td>{nombreDelTipo(prestamo)}</td>
                  <td>{fechaCorta(prestamo.fechaApertura)}</td>
                  <td className="numero">{dinero(prestamo.monto)}</td>
                  <td className="numero">{dinero(prestamo.capitalPendiente)}</td>
                  <td>
                    <Estado valor={prestamo.estado} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Grupo>
    </>
  )
}
