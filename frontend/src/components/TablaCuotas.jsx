import { dinero, fechaCorta, numero } from '../lib/formato'
import { Dato, Grupo } from './Basicos'

export default function TablaCuotas({ tabla, esSaldoFijo, conGastoFinanciado }) {
  return (
    <Grupo titulo="Tabla de amortización">
      <div className="datos">
        <Dato etiqueta="Desembolso" valor={dinero(tabla.desembolso)} resaltado="principal" />
        <Dato etiqueta="Fecha del primer pago" valor={fechaCorta(tabla.fechaPrimerPago)} />
        <Dato etiqueta="Total de intereses" valor={dinero(tabla.totalInteres)} />
        <Dato etiqueta="Total a pagar" valor={dinero(tabla.totalAPagar)} />
      </div>

      {esSaldoFijo && (
        <p className="nota">
          En saldo fijo esta tabla es una proyección. Al guardar solo se crea la cuota 1 y las demás se generan cuando
          se salda la anterior.
        </p>
      )}

      <div className="tabla-contenedor tabla-con-scroll">
        <table className="tabla">
          <thead>
            <tr>
              <th>No.</th>
              <th>Capital</th>
              <th>Interés</th>
              <th>Seguro</th>
              {conGastoFinanciado && <th>Gasto de cierre</th>}
              <th>Cuota</th>
              <th>Fecha de pago</th>
              <th>Balance</th>
              <th>Cuotas restantes</th>
            </tr>
          </thead>
          <tbody>
            {tabla.cuotas.map((cuota) => (
              <tr key={cuota.numero}>
                <td>{cuota.numero}</td>
                <td className="numero">{numero(cuota.capital)}</td>
                <td className="numero">{numero(cuota.interes)}</td>
                <td className="numero">{numero(cuota.seguro)}</td>
                {conGastoFinanciado && <td className="numero">{numero(cuota.gasto)}</td>}
                <td className="numero">{numero(cuota.valorCuota)}</td>
                <td>{fechaCorta(cuota.fecha)}</td>
                <td className="numero">{numero(cuota.balance)}</td>
                <td className="numero">{cuota.restantes}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td className="numero">{numero(tabla.totalCapital)}</td>
              <td className="numero">{numero(tabla.totalInteres)}</td>
              <td className="numero">{numero(tabla.totalSeguro)}</td>
              {conGastoFinanciado && <td className="numero">{numero(tabla.totalGasto)}</td>}
              <td className="numero">{numero(tabla.totalAPagar)}</td>
              <td colSpan={3}></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Grupo>
  )
}
