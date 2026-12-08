import { useState } from 'react'
import { buscarPersona, nombreCompleto } from '../api/clientes'
import { useDb } from '../api/db'
import { buscarPrestamo } from '../api/prestamos'
import { useAviso } from '../components/Avisos'
import { BarraDeAcciones, Dato, Estado, Grupo, Pestanas } from '../components/Basicos'
import ModalConsulta from '../components/ModalConsulta'
import ModalRecibo from '../components/ModalRecibo'
import SinSeleccion from '../components/SinSeleccion'
import { COLUMNAS_PRESTAMO } from '../components/columnas'
import { buscarTipoAmortizacion, buscarTipoPlazo } from '../lib/amortizacion'
import { dinero } from '../lib/formato'
import DetalleCuotas from './recibos/DetalleCuotas'
import FormularioPago from './recibos/FormularioPago'
import HistorialPagos from './recibos/HistorialPagos'

const PESTANAS = [
  { id: 'pago', nombre: 'Aplicar pago' },
  { id: 'cuotas', nombre: 'Detalle de cuotas' },
  { id: 'historial', nombre: 'Historial de pagos' },
]

export default function Recibos() {
  const db = useDb()
  const avisar = useAviso()
  const [prestamoId, setPrestamoId] = useState(null)
  const [pestana, setPestana] = useState('pago')
  const [consultaAbierta, setConsultaAbierta] = useState(false)
  const [reciboAbierto, setReciboAbierto] = useState(null)

  const prestamo = buscarPrestamo(prestamoId)

  function elegirPrestamo(elegido) {
    setPrestamoId(elegido.id)
    setPestana('pago')
  }

  function mostrarReciboNuevo(recibo) {
    avisar(`Recibo ${recibo.numero} aplicado.`)
    setReciboAbierto(recibo)
  }

  function contenido() {
    const cliente = buscarPersona(prestamo.clienteId)
    const estaActivo = prestamo.estado === 'Activo'
    const recibos = db.recibos.filter((recibo) => recibo.prestamoId === prestamo.id).reverse()
    const condiciones = `${prestamo.plazo} cuotas, ${prestamo.tasa}% mensual, ${buscarTipoPlazo(prestamo.tipoPlazo).nombre}`

    return (
      <>
        <Grupo titulo={`Préstamo ${prestamo.numero}`}>
          <div className="datos">
            <Dato etiqueta="Cliente" valor={nombreCompleto(cliente)} />
            <Dato etiqueta="Documento" valor={cliente.numeroDocumento} />
            <Dato etiqueta="Monto" valor={dinero(prestamo.monto)} />
            <Dato etiqueta="Condiciones" valor={condiciones} />
            <Dato etiqueta="Amortización" valor={buscarTipoAmortizacion(prestamo.amortizacion).nombre} />
            <Dato etiqueta="Estado" valor={<Estado valor={prestamo.estado} />} />
          </div>
          <div className="datos">
            <Dato etiqueta="Balance general" valor={dinero(prestamo.saldos.general)} resaltado="principal" />
            <Dato etiqueta="Balance a la fecha" valor={dinero(prestamo.saldos.fecha)} />
            <Dato etiqueta="Capital pendiente" valor={dinero(prestamo.capitalPendiente)} />
            <Dato
              etiqueta="Mora pendiente"
              valor={dinero(prestamo.moraPendiente)}
              resaltado={prestamo.moraPendiente > 0 ? 'alerta' : null}
            />
          </div>
        </Grupo>

        <Grupo titulo="Consultas y pagos">
          <Pestanas opciones={PESTANAS} activa={pestana} onCambiar={setPestana} />
          <div className="pestana-contenido">
            {pestana === 'pago' && estaActivo && (
              <FormularioPago key={prestamo.id} prestamo={prestamo} onCobrado={mostrarReciboNuevo} />
            )}
            {pestana === 'pago' && !estaActivo && <p className="nota">Este préstamo ya no admite pagos.</p>}
            {pestana === 'cuotas' && <DetalleCuotas prestamo={prestamo} />}
            {pestana === 'historial' && <HistorialPagos recibos={recibos} onVerRecibo={setReciboAbierto} />}
          </div>
        </Grupo>
      </>
    )
  }

  return (
    <>
      <BarraDeAcciones titulo="Recibo de ingresos">
        <button type="button" className="boton boton-principal" onClick={() => setConsultaAbierta(true)}>
          Buscar préstamo
        </button>
      </BarraDeAcciones>

      {prestamo ? (
        contenido()
      ) : (
        <SinSeleccion
          titulo="Préstamo"
          mensaje="Busque el préstamo por cliente, documento o número."
          textoBoton="Buscar préstamo"
          onSeleccionar={() => setConsultaAbierta(true)}
        />
      )}

      {consultaAbierta && (
        <ModalConsulta
          titulo="Consulta de préstamos"
          columnas={COLUMNAS_PRESTAMO}
          filas={db.prestamos}
          onSeleccionar={elegirPrestamo}
          onCerrar={() => setConsultaAbierta(false)}
        />
      )}
      {reciboAbierto && <ModalRecibo recibo={reciboAbierto} onCerrar={() => setReciboAbierto(null)} />}
    </>
  )
}
