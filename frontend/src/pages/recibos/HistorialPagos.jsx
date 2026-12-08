import { TIPOS_PAGO } from '../../api/pagos'
import { fechaCorta, numero } from '../../lib/formato'

export default function HistorialPagos({ recibos, onVerRecibo }) {
  if (recibos.length === 0) {
    return <p className="nota">Este préstamo todavía no tiene pagos.</p>
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>Recibo</th>
            <th>Fecha</th>
            <th>Tipo de pago</th>
            <th>Mora</th>
            <th>Interés</th>
            <th>Capital</th>
            <th>Total</th>
            <th>Usuario</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {recibos.map((recibo) => (
            <tr key={recibo.id}>
              <td>{recibo.numero}</td>
              <td>{fechaCorta(recibo.fecha)}</td>
              <td>{TIPOS_PAGO[recibo.tipoPago]}</td>
              <td className="numero">{numero(recibo.totales.mora)}</td>
              <td className="numero">{numero(recibo.totales.interes)}</td>
              <td className="numero">{numero(recibo.totales.capital)}</td>
              <td className="numero">{numero(recibo.montoRecibido)}</td>
              <td>{recibo.usuario}</td>
              <td>
                <button type="button" className="boton boton-chico" onClick={() => onVerRecibo(recibo)}>
                  Ver recibo
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
