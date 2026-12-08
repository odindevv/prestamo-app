import { BASES_DE_SALDO } from '../../api/renovaciones'
import { dinero, fechaCorta } from '../../lib/formato'

export default function PrestamosARenovar({ prestamos, bases, onMarcar, onCambiarBase }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>Renovar</th>
            <th>Número</th>
            <th>Apertura</th>
            <th>Monto</th>
            {BASES_DE_SALDO.map((base) => (
              <th key={base.id}>{base.nombre}</th>
            ))}
            <th>Base de saldo a cancelar</th>
            <th>Monto a cancelar</th>
          </tr>
        </thead>
        <tbody>
          {prestamos.map((prestamo) => {
            const base = bases[prestamo.id]
            const estaMarcado = base !== undefined

            return (
              <tr key={prestamo.id} className={estaMarcado ? 'fila-marcada' : ''}>
                <td>
                  <input type="checkbox" checked={estaMarcado} onChange={() => onMarcar(prestamo)} />
                </td>
                <td>{prestamo.numero}</td>
                <td>{fechaCorta(prestamo.fechaApertura)}</td>
                <td className="numero">{dinero(prestamo.monto)}</td>
                {BASES_DE_SALDO.map((opcion) => (
                  <td key={opcion.id} className="numero">
                    {dinero(prestamo.saldos[opcion.id])}
                  </td>
                ))}
                <td>
                  <select
                    disabled={!estaMarcado}
                    value={base ?? 'fecha'}
                    onChange={(evento) => onCambiarBase(prestamo, evento.target.value)}
                  >
                    {BASES_DE_SALDO.map((opcion) => (
                      <option key={opcion.id} value={opcion.id}>
                        {opcion.nombre}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="numero">{estaMarcado ? dinero(prestamo.saldos[base]) : ''}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
