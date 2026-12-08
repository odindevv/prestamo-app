import { useState } from 'react'
import { useDb } from '../api/db'
import { buscarTipoAmortizacion, TIPOS_AMORTIZACION, TIPOS_PLAZO } from '../lib/amortizacion'
import { dinero } from '../lib/formato'
import { Grupo } from './Basicos'
import { Campo, CampoSelect, CampoTexto } from './Campo'
import ModalNuevoTipo from './ModalNuevoTipo'
import TablaCuotas from './TablaCuotas'

const OPCIONES_PLAZO = TIPOS_PLAZO.map((tipo) => ({ valor: tipo.id, texto: tipo.nombre }))
const OPCIONES_AMORTIZACION = TIPOS_AMORTIZACION.map((tipo) => ({ valor: tipo.id, texto: tipo.nombre }))
const OPCIONES_MORA = [
  { valor: 'porcentaje', texto: 'Porcentaje (%)' },
  { valor: 'monto', texto: 'Monto fijo (RD$)' },
]
const OPCIONES_SEGURO = [
  { valor: 'repartido', texto: 'Repartido entre las cuotas' },
  { valor: 'fijo', texto: 'Fijo en cada cuota' },
]

export default function PrestamoForm({ formulario, bloqueado, limite }) {
  const db = useDb()
  const [creandoTipo, setCreandoTipo] = useState(false)
  const { valores, errores, tabla, cambiar, calcular } = formulario

  const tiposActivos = db.tiposPrestamo.filter((tipo) => tipo.estado === 'Activo')
  const opcionesTipo = [
    { valor: '', texto: 'Seleccione...' },
    ...tiposActivos.map((tipo) => ({ valor: tipo.id, texto: tipo.nombre })),
  ]

  return (
    <>
      <Grupo titulo="Parámetros del préstamo">
        <fieldset className="sin-borde" disabled={bloqueado}>
          <div className="rejilla">
            <Campo etiqueta="Tipo de préstamo" requerido error={errores.tipoPrestamoId}>
              <div className="con-boton">
                <select
                  value={valores.tipoPrestamoId}
                  onChange={(evento) => cambiar('tipoPrestamoId', evento.target.value)}
                >
                  {opcionesTipo.map((opcion) => (
                    <option key={opcion.valor} value={opcion.valor}>
                      {opcion.texto}
                    </option>
                  ))}
                </select>
                <button type="button" className="boton" onClick={() => setCreandoTipo(true)}>
                  Nuevo
                </button>
              </div>
            </Campo>
            <CampoTexto
              etiqueta="Monto (RD$)"
              requerido
              tipo="number"
              min="0"
              valor={valores.monto}
              error={errores.monto}
              ayuda={limite !== null ? `Disponible: ${dinero(limite)}` : ''}
              onCambiar={(valor) => cambiar('monto', valor)}
            />
            <CampoTexto
              etiqueta="Plazo (cantidad de cuotas)"
              requerido
              tipo="number"
              min="1"
              valor={valores.plazo}
              error={errores.plazo}
              onCambiar={(valor) => cambiar('plazo', valor)}
            />
            <CampoTexto
              etiqueta="Tasa de interés (% mensual)"
              requerido
              tipo="number"
              min="0"
              step="0.25"
              valor={valores.tasa}
              error={errores.tasa}
              onCambiar={(valor) => cambiar('tasa', valor)}
            />

            <CampoSelect
              etiqueta="Tipo de plazo"
              requerido
              valor={valores.tipoPlazo}
              opciones={OPCIONES_PLAZO}
              onCambiar={(valor) => cambiar('tipoPlazo', valor)}
            />
            <CampoSelect
              etiqueta="Tipo de amortización"
              requerido
              ancho={2}
              valor={valores.amortizacion}
              opciones={OPCIONES_AMORTIZACION}
              ayuda={buscarTipoAmortizacion(valores.amortizacion).ayuda}
              onCambiar={(valor) => cambiar('amortizacion', valor)}
            />
            <div className="campo">
              {valores.tipoPlazo === 'diario' && (
                <>
                  <span className="campo-etiqueta">Días que se cuentan</span>
                  <label className="opcion">
                    <input
                      type="checkbox"
                      checked={valores.incluyeSabado}
                      onChange={(evento) => cambiar('incluyeSabado', evento.target.checked)}
                    />
                    Sábados
                  </label>
                  <label className="opcion">
                    <input
                      type="checkbox"
                      checked={valores.incluyeDomingo}
                      onChange={(evento) => cambiar('incluyeDomingo', evento.target.checked)}
                    />
                    Domingos
                  </label>
                </>
              )}
            </div>

            <CampoSelect
              etiqueta="Tipo de mora"
              valor={valores.tipoMora}
              opciones={OPCIONES_MORA}
              onCambiar={(valor) => cambiar('tipoMora', valor)}
            />
            <CampoTexto
              etiqueta="Mora por cuota vencida"
              requerido
              tipo="number"
              min="0"
              valor={valores.valorMora}
              error={errores.valorMora}
              onCambiar={(valor) => cambiar('valorMora', valor)}
            />
            <CampoSelect
              etiqueta="Tipo de seguro"
              valor={valores.seguroTipo}
              opciones={OPCIONES_SEGURO}
              onCambiar={(valor) => cambiar('seguroTipo', valor)}
            />
            <CampoTexto
              etiqueta="Seguro (RD$)"
              tipo="number"
              min="0"
              valor={valores.seguroMonto}
              error={errores.seguroMonto}
              onCambiar={(valor) => cambiar('seguroMonto', valor)}
            />

            <CampoTexto
              etiqueta="Gasto de cierre (RD$)"
              tipo="number"
              min="0"
              valor={valores.gastoCierre}
              error={errores.gastoCierre}
              ayuda={
                valores.gastoFinanciado ? 'Se suma a las cuotas en partes iguales.' : 'Se descuenta del desembolso.'
              }
              onCambiar={(valor) => cambiar('gastoCierre', valor)}
            />
            <div className="campo">
              <span className="campo-etiqueta">Financiamiento</span>
              <label className="opcion">
                <input
                  type="checkbox"
                  checked={valores.gastoFinanciado}
                  onChange={(evento) => cambiar('gastoFinanciado', evento.target.checked)}
                />
                Financiar el gasto de cierre
              </label>
            </div>
            <CampoTexto
              etiqueta="Fecha de apertura"
              requerido
              tipo="date"
              valor={valores.fechaApertura}
              error={errores.fechaApertura}
              onCambiar={(valor) => cambiar('fechaApertura', valor)}
            />
            <CampoTexto
              etiqueta="Fecha del primer pago"
              requerido
              tipo="date"
              valor={valores.fechaPrimerPago}
              error={errores.fechaPrimerPago}
              ayuda="Se sugiere según el tipo de plazo, pero puede cambiarla."
              onCambiar={(valor) => cambiar('fechaPrimerPago', valor)}
            />
          </div>

          <div className="pie-grupo">
            <button type="button" className="boton boton-principal" onClick={calcular}>
              Calcular
            </button>
          </div>
        </fieldset>
      </Grupo>

      {tabla && (
        <TablaCuotas
          tabla={tabla}
          esSaldoFijo={valores.amortizacion === 'fijo'}
          conGastoFinanciado={valores.gastoFinanciado}
        />
      )}

      {creandoTipo && (
        <ModalNuevoTipo
          onCreado={(tipo) => cambiar('tipoPrestamoId', String(tipo.id))}
          onCerrar={() => setCreandoTipo(false)}
        />
      )}
    </>
  )
}
