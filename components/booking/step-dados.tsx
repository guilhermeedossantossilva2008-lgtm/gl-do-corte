'use client'

import { formatarWhatsapp } from '@/lib/services'
import type { Reserva } from './booking-flow'
import { PrimaryButton, StepTitle, StickyFooter } from './ui'

type Props = {
  reserva: Reserva
  onChange: (p: Partial<Reserva>) => void
  onContinuar: () => void
}

export function StepDados({ reserva, onChange, onContinuar }: Props) {
  const nomeValido = reserva.nome.trim().length >= 3
  const whatsValido = reserva.whatsapp.replace(/\D/g, '').length >= 10

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault()
        if (nomeValido && whatsValido) onContinuar()
      }}
    >
      <StepTitle titulo="Seus dados" descricao="Usaremos seu WhatsApp para confirmar o horário." />

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="nome" className="text-sm font-semibold">
            Nome completo
          </label>
          <input
            id="nome"
            name="nome"
            autoComplete="name"
            required
            minLength={3}
            maxLength={100}
            value={reserva.nome}
            onChange={(e) => onChange({ nome: e.target.value })}
            placeholder="Ex.: João da Silva"
            className="h-14 rounded-2xl border border-input bg-card px-4 text-base outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="whatsapp" className="text-sm font-semibold">
            WhatsApp
          </label>
          <input
            id="whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            value={formatarWhatsapp(reserva.whatsapp)}
            onChange={(e) => onChange({ whatsapp: e.target.value.replace(/\D/g, '').slice(0, 11) })}
            placeholder="(71) 98888-8888"
            aria-describedby="whatsapp-ajuda"
            className="h-14 rounded-2xl border border-input bg-card px-4 text-base outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20"
          />
          <p id="whatsapp-ajuda" className="text-xs text-muted-foreground">
            Com DDD, apenas números.
          </p>
        </div>
      </div>

      <StickyFooter>
        <PrimaryButton type="submit" disabled={!nomeValido || !whatsValido}>
          Revisar agendamento
        </PrimaryButton>
      </StickyFooter>
    </form>
  )
}
