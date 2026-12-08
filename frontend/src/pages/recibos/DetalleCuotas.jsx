import { Estado } from '../../components/Basicos'
import { fechaCorta, numero } from '../../lib/formato'

export default function DetalleCuotas({ prestamo }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>No.</th>
            <th>Fecha de pago</th>
            <th>Capital</th>
            <th>Interés</th>
            <th>Seguro</th>
            <th>Mora</th>
            <th>Cuota</th>
            <th>Pendiente</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {prestamo.cuotas.map((cuota) => (
            <tr key={cuota.id}>
              <td>{cuota.numero}</td>
              <td>{fechaCorta(cuota.fecha)}</td>
              <td className="numero">{numero(cuota.capital)}</td>
              <td className="numero">{numero(cuota.interes)}</td>
              <td className="numero">{numero(cuota.seguro + cuota.gasto)}</td>
              <td className="numero">{numero(cuota.mora)}</td>
              <td className="numero">{numero(cuota.valorCuota)}</td>
              <td className="numero">{numero(cuota.pendiente)}</td>
              <td>
                <Estado valor={cuota.estado} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
