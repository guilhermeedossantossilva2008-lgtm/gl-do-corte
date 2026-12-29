'use client'

import { useState, useTransition } from 'react'
import { Loader2 } from 'lucide-react'
import { criarAgendamento } from '@/app/actions/agendamento'
import {
  calcularResumo,
  formatarData,
  formatarDuracao,
  formatarHora,
  formatarPreco,
  formatarWhatsapp,
} from '@/lib/services'
import type { Reserva } from './booking-flow'
import { PrimaryButton, StepTitle, StickyFooter } from './ui'

type Props = {
  reserva: Reserva
  onConfirmado: () => void
  onHorarioOcupado: () => void
}

export function StepRevisao({ reserva, onConfirmado, onHorarioOcupado }: Props) {
  const { itens, total, duracao, sinal, restante, integral } = calcularResumo(reserva.servicos)
  const [erro, setErro] = useState<string | null>(null)
  const [pendente, iniciar] = useTransition()

  const confirmar = () => {
    setErro(null)
    iniciar(async () => {
      const r = await criarAgendamento({
        servicos: reserva.servicos,
        data: reserva.data ?? '',
        horario: reserva.horario ?? '',
        nome: reserva.nome,
        whatsapp: reserva.whatsapp,
      })
      if (r.ok) onConfirmado()
      else if (r.horarioOcupado) {
        alert(r.erro)
        onHorarioOcupado()
      } else setErro(r.erro)
    })
  }

  return (
    <div className="flex flex-1 flex-col">
      <StepTitle titulo="Revise seu agendamento" descricao="Confira se está tudo certo antes de confirmar." />

      <div className="flex flex-col rounded-2xl border bg-card">
        <div className="flex flex-col gap-2 border-b p-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Serviços</span>
          <ul className="flex flex-col gap-1.5">
            {itens.map((s) => (
              <li key={s.id} className="flex justify-between text-sm">
                <span>
                  {s.nome} <span className="text-muted-foreground">· {formatarDuracao(s.duracao)}</span>
                </span>
                <span className="font-semibold">{formatarPreco(s.preco)}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">Duração estimada: {formatarDuracao(duracao)}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 border-b p-4 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Data</dt>
            <dd className="font-semibold capitalize">{reserva.data && formatarData(reserva.data)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Horário</dt>
            <dd className="font-semibold">{reserva.horario && formatarHora(reserva.horario)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Nome</dt>
            <dd className="font-semibold break-words">{reserva.nome}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">WhatsApp</dt>
            <dd className="font-semibold">{formatarWhatsapp(reserva.whatsapp)}</dd>
          </div>
        </dl>
        <dl className="flex flex-col gap-2 p-4 text-sm">
          <div className="flex justify-between">
            <dt>Valor total</dt>
            <dd className="font-semibold">{formatarPreco(total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{integral ? 'Pagamento integral (agora via Pix)' : 'Sinal de 50% (agora via Pix)'}</dt>
            <dd className="font-semibold">- {formatarPreco(sinal)}</dd>
          </div>
          <div className="mt-1 flex items-center justify-between rounded-xl bg-primary p-3 text-primary-foreground">
            <dt className="font-semibold">Restante na barbearia</dt>
            <dd className="font-display text-xl">{formatarPreco(restante)}</dd>
          </div>
          {integral && (
            <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
              Serviços de até R$ 15,00 são pagos 100% no Pix para garantir a reserva.
            </p>
          )}
        </dl>
      </div>

      {erro && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {erro}
        </p>
      )}

      <StickyFooter>
        <PrimaryButton type="button" onClick={confirmar} disabled={pendente}>
          {pendente && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {pendente ? 'Reservando...' : integral ? 'Confirmar e pagar' : 'Confirmar e pagar sinal'}
        </PrimaryButton>
      </StickyFooter>
    </div>
  )
}
