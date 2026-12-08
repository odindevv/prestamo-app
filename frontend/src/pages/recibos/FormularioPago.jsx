import { useEffect, useState } from 'react'
import { aplicarPago, simularPago } from '../../api/pagos'
import { useAviso } from '../../components/Avisos'
import { Campo, CampoSelect } from '../../components/Campo'
import { dinero, numero } from '../../lib/formato'

const TIPOS = [
  {
    id: 'normal',
    nombre: 'Pago normal',
    detalle: 'Cubre las cuotas más antiguas en este orden: seguro, mora, interés y capital.',
  },
  {
    id: 'abono_capital',
    nombre: 'Abono a capital',
    detalle: 'Reduce el capital y recalcula las cuotas futuras que no estén vencidas.',
  },
  { id: 'solo_mora', nombre: 'Gestión de mora', detalle: 'Afecta solamente la mora acumulada.' },
]
const FORMATOS = [
  { valor: 'POS80', texto: 'POS 80 mm' },
  { valor: 'A4', texto: 'A4' },
]
const MODOS_DE_ABONO = [
  { valor: 'cuota', texto: 'Reducir el valor de la cuota' },
  { valor: 'plazo', texto: 'Reducir el plazo' },
]

export default function FormularioPago({ prestamo, onCobrado }) {
  const avisar = useAviso()
  const [tipo, setTipo] = useState('normal')
  const [monto, setMonto] = useState('')
  const [modo, setModo] = useState('cuota')
  const [formato, setFormato] = useState('POS80')

  const [simulacion, setSimulacion] = useState(null)
  const [error, setError] = useState('')

  const proximaCuota = prestamo.cuotas.find((cuota) => cuota.estado !== 'Pagada')
  const permiteElegirModo = tipo === 'abono_capital' && prestamo.amortizacion !== 'fijo'

  useEffect(() => {
    let sigueVigente = true

    async function simular() {
      if (!(Number(monto) > 0)) {
        setSimulacion(null)
        setError('')
        return
      }

      try {
        const resultado = await simularPago(prestamo.id, { tipo, monto: Number(monto), modo })
        if (!sigueVigente) return
        setSimulacion(resultado)
        setError('')
      } catch (errorAlSimular) {
        if (!sigueVigente) return
        setSimulacion(null)
        setError(errorAlSimular.message)
      }
    }

    simular()
    return () => {
      sigueVigente = false
    }
  }, [prestamo.id, tipo, monto, modo])

  function cambiarTipo(nuevoTipo) {
    setTipo(nuevoTipo)
    setMonto('')
  }

  function sugerirMonto() {
    const sugerido = tipo === 'solo_mora' ? prestamo.moraPendiente : proximaCuota.pendiente
    setMonto(String(sugerido))
  }

  async function cobrar() {
    try {
      const recibo = await aplicarPago(prestamo.id, { tipo, monto: Number(monto), modo, formato })
      setMonto('')
      onCobrado(recibo)
    } catch (errorAlCobrar) {
      avisar(errorAlCobrar.message, 'error')
    }
  }

  return (
    <div className="pago">
      <div>
        <span className="campo-etiqueta">Tipo de pago</span>
        {TIPOS.map((opcion) => (
          <label className="opcion opcion-pago" key={opcion.id}>
            <input type="radio" name="tipoPago" checked={tipo === opcion.id} onChange={() => cambiarTipo(opcion.id)} />
            <span>
              <b>{opcion.nombre}.</b> {opcion.detalle}
            </span>
          </label>
        ))}

        <div className="rejilla rejilla-2">
          <Campo etiqueta="Monto recibido (RD$)" requerido error={error}>
            <div className="con-boton">
              <input type="number" min="0" value={monto} onChange={(evento) => setMonto(evento.target.value)} />
              {tipo !== 'abono_capital' && (
                <button type="button" className="boton" onClick={sugerirMonto}>
                  {tipo === 'solo_mora' ? 'Toda la mora' : 'Cuota completa'}
                </button>
              )}
            </div>
          </Campo>
          <CampoSelect etiqueta="Formato del recibo" valor={formato} opciones={FORMATOS} onCambiar={setFormato} />
          {permiteElegirModo && (
            <CampoSelect
              etiqueta="Efecto del abono"
              ancho={2}
              valor={modo}
              opciones={MODOS_DE_ABONO}
              onCambiar={setModo}
            />
          )}
        </div>

        <button type="button" className="boton boton-principal" disabled={!simulacion} onClick={cobrar}>
          Aplicar pago
        </button>
      </div>

      <div>
        <span className="campo-etiqueta">Distribución del pago</span>
        {!simulacion && <p className="nota">Digite un monto para ver cómo se aplicará.</p>}
        {simulacion && (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Cuota</th>
                  <th>Seguro</th>
                  <th>Mora</th>
                  <th>Interés</th>
                  <th>Capital</th>
                </tr>
              </thead>
              <tbody>
                {simulacion.detalle.map((linea) => (
                  <tr key={linea.cuota ?? 'abono'}>
                    <td>{linea.cuota ?? 'Abono'}</td>
                    <td className="numero">{numero(linea.seguro + linea.gasto)}</td>
                    <td className="numero">{numero(linea.mora)}</td>
                    <td className="numero">{numero(linea.interes)}</td>
                    <td className="numero">{numero(linea.capital)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4}>Balance después del pago</td>
                  <td className="numero">{dinero(simulacion.balancePosterior)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
