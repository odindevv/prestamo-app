import { buscarPersona, nombreCompleto } from '../api/clientes'
import { TIPOS_PAGO } from '../api/pagos'
import { buscarPrestamo } from '../api/prestamos'
import { dinero, fechaCorta, numero } from '../lib/formato'

export const CONCEPTOS_DEL_RECIBO = [
  { clave: 'mora', nombre: 'Mora' },
  { clave: 'interes', nombre: 'Interés' },
  { clave: 'seguro', nombre: 'Seguro' },
  { clave: 'gasto', nombre: 'Gasto de cierre' },
  { clave: 'capital', nombre: 'Capital' },
]

export default function Recibo({ recibo, formato }) {
  const prestamo = buscarPrestamo(recibo.prestamoId)
  const cliente = buscarPersona(prestamo.clienteId)
  const conceptosAplicados = CONCEPTOS_DEL_RECIBO.filter((concepto) => recibo.totales[concepto.clave] > 0)
  const cuotasAfectadas = recibo.detalle.filter((linea) => linea.cuota !== null).map((linea) => linea.cuota)

  return (
    <div id="recibo" className={`recibo ${formato === 'A4' ? 'recibo-a4' : 'recibo-pos'}`}>
      <div className="recibo-encabezado">
        <strong>Sistema de Gestión de Préstamos</strong>
        <span>Recibo de ingreso</span>
      </div>

      <table>
        <tbody>
          <tr>
            <td>Recibo</td>
            <td>{recibo.numero}</td>
          </tr>
          <tr>
            <td>Fecha</td>
            <td>{fechaCorta(recibo.fecha)}</td>
          </tr>
          <tr>
            <td>Cliente</td>
            <td>{nombreCompleto(cliente)}</td>
          </tr>
          <tr>
            <td>Documento</td>
            <td>{cliente.numeroDocumento}</td>
          </tr>
          <tr>
            <td>Préstamo</td>
            <td>{prestamo.numero}</td>
          </tr>
          <tr>
            <td>Tipo de pago</td>
            <td>{TIPOS_PAGO[recibo.tipoPago]}</td>
          </tr>
        </tbody>
      </table>

      <table className="recibo-desglose">
        <tbody>
          {conceptosAplicados.map((concepto) => (
            <tr key={concepto.clave}>
              <td>{concepto.nombre}</td>
              <td>{numero(recibo.totales[concepto.clave])}</td>
            </tr>
          ))}
          <tr className="recibo-total">
            <td>Total recibido</td>
            <td>{dinero(recibo.montoRecibido)}</td>
          </tr>
          {recibo.descuento > 0 && (
            <tr>
              <td>Descuento</td>
              <td>{dinero(recibo.descuento)}</td>
            </tr>
          )}
          <tr>
            <td>Balance restante</td>
            <td>{dinero(recibo.balancePosterior)}</td>
          </tr>
        </tbody>
      </table>

      {cuotasAfectadas.length > 0 && <p>Cuotas afectadas: {cuotasAfectadas.join(', ')}</p>}
      <p>Cobrado por: {recibo.usuario}</p>
      <p className="recibo-firma">Firma</p>
    </div>
  )
}
