import { useState } from 'react'
import { buscarPersona, nombreCompleto } from '../api/clientes'
import { enviarRecibo, TIPOS_PAGO } from '../api/pagos'
import { buscarPrestamo } from '../api/prestamos'
import { correoValido } from '../lib/documentos'
import { dinero, fechaCorta } from '../lib/formato'
import { useAviso } from './Avisos'
import Modal from './Modal'
import Recibo, { CONCEPTOS_DEL_RECIBO } from './Recibo'

function textoDelRecibo(recibo, prestamo, cliente) {
  const lineas = [
    `Recibo ${recibo.numero} - ${fechaCorta(recibo.fecha)}`,
    `Cliente: ${nombreCompleto(cliente)}`,
    `Préstamo: ${prestamo.numero} (${TIPOS_PAGO[recibo.tipoPago]})`,
  ]

  for (const concepto of CONCEPTOS_DEL_RECIBO) {
    const aplicado = recibo.totales[concepto.clave]
    if (aplicado > 0) lineas.push(`${concepto.nombre}: ${dinero(aplicado)}`)
  }

  lineas.push(`Total recibido: ${dinero(recibo.montoRecibido)}`)
  lineas.push(`Balance restante: ${dinero(recibo.balancePosterior)}`)
  return lineas.join('\n')
}

export default function ModalRecibo({ recibo, onCerrar }) {
  const avisar = useAviso()
  const prestamo = buscarPrestamo(recibo.prestamoId)
  const cliente = buscarPersona(prestamo.clienteId)

  const [formato, setFormato] = useState(recibo.formato)
  const [usarCorreoDelCliente, setUsarCorreoDelCliente] = useState(cliente.correo !== '')
  const [otroCorreo, setOtroCorreo] = useState('')
  const [enviando, setEnviando] = useState(false)

  const texto = textoDelRecibo(recibo, prestamo, cliente)
  const enlaceWhatsApp = 'https://wa.me/?text=' + encodeURIComponent(texto)
  const correo = usarCorreoDelCliente ? cliente.correo : otroCorreo.trim()

  function imprimir() {
    const tamanoPagina = document.createElement('style')
    tamanoPagina.textContent =
      formato === 'A4' ? '@page { size: A4; margin: 15mm; }' : '@page { size: 80mm auto; margin: 3mm; }'
    document.head.appendChild(tamanoPagina)
    window.addEventListener('afterprint', () => tamanoPagina.remove(), { once: true })
    window.print()
  }

  async function compartir() {
    if (!navigator.share) {
      await navigator.clipboard.writeText(texto)
      avisar('El navegador no permite compartir. El recibo se copió al portapapeles.')
      return
    }

    try {
      await navigator.share({ title: `Recibo ${recibo.numero}`, text: texto })
    } catch {
      avisar('No se compartió el recibo.', 'error')
    }
  }

  async function enviarPorCorreo() {
    if (!correoValido(correo)) {
      avisar('Escriba un correo válido.', 'error')
      return
    }

    setEnviando(true)
    try {
      await enviarRecibo(recibo.id, correo)
      avisar(`Recibo enviado a ${correo}.`)
    } catch (error) {
      avisar(error.message, 'error')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={`Recibo ${recibo.numero}`} onCerrar={onCerrar} ancho={formato === 'A4' ? 1040 : 720}>
      <div className="recibo-modal">
        <div className="recibo-vista">
          <Recibo recibo={recibo} formato={formato} />
        </div>

        <div className="recibo-opciones">
          <fieldset className="grupo">
            <legend>Imprimir</legend>
            <label className="opcion">
              <input type="radio" checked={formato === 'POS80'} onChange={() => setFormato('POS80')} />
              POS 80 mm
            </label>
            <label className="opcion">
              <input type="radio" checked={formato === 'A4'} onChange={() => setFormato('A4')} />
              A4
            </label>
            <button type="button" className="boton boton-principal" onClick={imprimir}>
              Imprimir
            </button>
          </fieldset>

          <fieldset className="grupo">
            <legend>Compartir</legend>
            <button type="button" className="boton" onClick={compartir}>
              Compartir
            </button>
            <a className="boton" href={enlaceWhatsApp} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </fieldset>

          <fieldset className="grupo">
            <legend>Enviar por correo</legend>
            <label className="opcion">
              <input
                type="radio"
                checked={usarCorreoDelCliente}
                disabled={cliente.correo === ''}
                onChange={() => setUsarCorreoDelCliente(true)}
              />
              {cliente.correo || 'El cliente no tiene correo'}
            </label>
            <label className="opcion">
              <input type="radio" checked={!usarCorreoDelCliente} onChange={() => setUsarCorreoDelCliente(false)} />
              Otro correo
            </label>
            {!usarCorreoDelCliente && (
              <input type="email" value={otroCorreo} onChange={(evento) => setOtroCorreo(evento.target.value)} />
            )}
            <button type="button" className="boton" disabled={enviando} onClick={enviarPorCorreo}>
              {enviando ? 'Enviando...' : 'Enviar'}
            </button>
          </fieldset>
        </div>
      </div>
    </Modal>
  )
}
