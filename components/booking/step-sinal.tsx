'use client'

import { useState } from 'react'
import { Check, Copy, MessageCircle } from 'lucide-react'
import {
  PIX_CHAVE,
  WHATSAPP_BARBEARIA,
  calcularResumo,
  formatarData,
  formatarHora,
  formatarPreco,
} from '@/lib/services'
import type { Reserva } from './booking-flow'
import { StepTitle } from './ui'

export function StepSinal({ reserva }: { reserva: Reserva }) {
  const [copiado, setCopiado] = useState(false)
  const { itens, total, sinal, restante, integral } = calcularResumo(reserva.servicos)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(PIX_CHAVE)
    } catch {
      const el = document.createElement('textarea')
      el.value = PIX_CHAVE
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  const mensagem = [
    integral
      ? 'Olá! Segue o comprovante do pagamento do meu agendamento na GL do Corte:'
      : 'Olá! Segue o comprovante do sinal do meu agendamento na GL do Corte:',
    '',
    `*Nome:* ${reserva.nome}`,
    `*Serviços:* ${itens.map((s) => s.nome).join(', ')}`,
    `*Data:* ${reserva.data ? formatarData(reserva.data, { weekday: undefined, month: '2-digit', year: 'numeric' }) : ''}`,
    `*Horário:* ${reserva.horario ? formatarHora(reserva.horario) : ''}`,
    `*Total:* ${formatarPreco(total)}`,
    integral ? `*Pago (100%):* ${formatarPreco(sinal)}` : `*Sinal pago (50%):* ${formatarPreco(sinal)}`,
    ...(integral ? [] : [`*Restante na barbearia:* ${formatarPreco(restante)}`]),
  ].join('\n')
  const linkWhats = `https://wa.me/${WHATSAPP_BARBEARIA}?text=${encodeURIComponent(mensagem)}`

  return (
    <div className="flex flex-1 flex-col">
      <StepTitle
        titulo={integral ? 'Pague o serviço' : 'Pague o sinal'}
        descricao={
          integral
            ? 'Seu horário está pré-reservado. Serviços de até R$ 15,00 são pagos 100% no Pix. Envie o comprovante para garantir.'
            : 'Seu horário está pré-reservado. Faça o Pix do sinal de 50% e envie o comprovante para garantir.'
        }
      />

      <div className="flex flex-col items-center gap-1 rounded-2xl bg-primary px-4 py-8 text-primary-foreground">
        <span className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">
          {integral ? 'Valor total (100%)' : 'Valor do sinal (50%)'}
        </span>
        <span className="font-display text-5xl">{formatarPreco(sinal)}</span>
        <span className="mt-2 text-sm text-primary-foreground/70">
          {integral ? 'Nada a pagar na barbearia' : `Restante na barbearia: ${formatarPreco(restante)}`}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-1 rounded-2xl border bg-card p-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Chave Pix (Telefone)</span>
        <span className="font-display text-2xl tracking-wide">{PIX_CHAVE}</span>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={copiar}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-display text-lg uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
        >
          {copiado ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
          {copiado ? 'Chave copiada!' : 'Copiar Chave Pix'}
        </button>
        <span className="sr-only" aria-live="polite">
          {copiado ? 'Chave Pix copiada' : ''}
        </span>
        <a
          href={linkWhats}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-whatsapp font-display text-lg uppercase tracking-wide text-whatsapp-foreground transition-opacity hover:opacity-90"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          Enviar comprovante no WhatsApp
        </a>
      </div>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground text-pretty">
        Após a confirmação do pagamento, seu horário fica garantido. Em caso de dúvidas, fale com a gente pelo WhatsApp.
      </p>
    </div>
  )
}
