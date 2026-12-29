'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { ChevronLeft, ChevronRight, Loader2, Plus } from 'lucide-react'
import {
  HORARIOS,
  MAX_DIAS_ANTECEDENCIA,
  agoraNoFuso,
  calcularResumo,
  formatarDuracao,
  formatarHora,
  formatarPreco,
  horaParaMinutos,
  horarioDisponivel,
  somarDias,
  type Intervalo,
} from '@/lib/services'
import { cn } from '@/lib/utils'
import type { Reserva } from './booking-flow'
import { PrimaryButton, StepTitle, StickyFooter } from './ui'

const fetcher = async (url: string) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error('Falha ao carregar')
  return r.json()
}

const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

type Props = {
  reserva: Reserva
  onChange: (p: Partial<Reserva>) => void
  onTrocar: () => void
  onContinuar: () => void
}

type Disponibilidade = { diaBloqueado: boolean; ocupados: Intervalo[]; bloqueados: string[] }

export function StepData({ reserva, onChange, onTrocar, onContinuar }: Props) {
  const agora = useMemo(() => agoraNoFuso(), [])
  const limite = somarDias(agora.data, MAX_DIAS_ANTECEDENCIA)
  const [mes, setMes] = useState(() => (reserva.data ?? agora.data).slice(0, 7))
  const { itens, total, duracao } = calcularResumo(reserva.servicos)

  const { data: mesInfo } = useSWR<{ dias: string[] }>(`/api/disponibilidade?mes=${mes}`, fetcher)
  const { data: dia, isLoading, error } = useSWR<Disponibilidade>(
    reserva.data ? `/api/disponibilidade?data=${reserva.data}` : null,
    fetcher,
    { refreshInterval: 30000 },
  )

  const [ano, mesNum] = mes.split('-').map(Number)
  const primeiroDiaSemana = new Date(Date.UTC(ano, mesNum - 1, 1)).getUTCDay()
  const diasNoMes = new Date(Date.UTC(ano, mesNum, 0)).getUTCDate()
  const nomeMes = new Date(Date.UTC(ano, mesNum - 1, 1)).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  const mudarMes = (delta: number) => {
    const d = new Date(Date.UTC(ano, mesNum - 1 + delta, 1))
    setMes(d.toISOString().slice(0, 7))
  }
  const podeVoltarMes = mes > agora.data.slice(0, 7)
  const podeAvancarMes = mes < limite.slice(0, 7)

  const estadoHorario = (h: string) => {
    if (!dia) return false
    if (dia.diaBloqueado) return false
    if (reserva.data === agora.data && horaParaMinutos(h) <= agora.minutos) return false
    return horarioDisponivel(h, duracao, dia.ocupados, dia.bloqueados)
  }

  const horarioSelecionadoValido = reserva.horario ? estadoHorario(reserva.horario) : false

  return (
    <div className="flex flex-1 flex-col">
      <StepTitle titulo="Escolha a data" />

      <section aria-label="Serviços selecionados" className="flex flex-col gap-3 rounded-2xl bg-primary p-4 text-primary-foreground">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">
              Serviços selecionados
            </span>
            <p className="font-semibold leading-snug">{itens.map((s) => s.nome).join(' + ')}</p>
            <p className="text-sm text-primary-foreground/70">
              {formatarDuracao(duracao)} · {formatarPreco(total)}
            </p>
          </div>
          <button
            type="button"
            onClick={onTrocar}
            className="shrink-0 rounded-full border border-primary-foreground/30 px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-primary-foreground hover:text-primary"
          >
            Trocar
          </button>
        </div>
      </section>

      <button
        type="button"
        onClick={onTrocar}
        className="mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-input text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
      >
        <Plus className="size-4" aria-hidden="true" />
        Adicionar outro serviço no mesmo dia
      </button>

      <section aria-label="Calendário" className="mt-6 rounded-2xl border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => mudarMes(-1)}
            disabled={!podeVoltarMes}
            aria-label="Mês anterior"
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-muted disabled:opacity-25"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <h2 className="font-display text-lg uppercase tracking-wide" aria-live="polite">
            {nomeMes}
          </h2>
          <button
            type="button"
            onClick={() => mudarMes(1)}
            disabled={!podeAvancarMes}
            aria-label="Próximo mês"
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-muted disabled:opacity-25"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center" role="grid">
          {DIAS_SEMANA.map((d, i) => (
            <span key={i} className="py-1 text-xs font-bold text-muted-foreground" aria-hidden="true">
              {d}
            </span>
          ))}
          {Array.from({ length: primeiroDiaSemana }).map((_, i) => (
            <span key={`v${i}`} aria-hidden="true" />
          ))}
          {Array.from({ length: diasNoMes }).map((_, i) => {
            const iso = `${mes}-${String(i + 1).padStart(2, '0')}`
            const bloqueado = mesInfo?.dias.includes(iso)
            const desabilitado = iso < agora.data || iso > limite || bloqueado
            const ativo = reserva.data === iso
            const hoje = iso === agora.data
            return (
              <button
                key={iso}
                type="button"
                disabled={desabilitado}
                onClick={() => onChange({ data: iso, horario: null })}
                aria-pressed={ativo}
                aria-label={new Date(`${iso}T12:00:00Z`).toLocaleDateString('pt-BR', {
                  day: 'numeric',
                  month: 'long',
                  timeZone: 'UTC',
                }) + (bloqueado ? ', indisponível' : '')}
                className={cn(
                  'flex aspect-square items-center justify-center rounded-full text-sm font-semibold transition-colors',
                  ativo && 'bg-primary text-primary-foreground',
                  !ativo && !desabilitado && 'hover:bg-muted',
                  hoje && !ativo && 'ring-1 ring-foreground',
                  desabilitado && 'text-muted-foreground/40',
                  bloqueado && 'line-through',
                )}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      </section>

      {reserva.data && (
        <section aria-label="Horários" className="mt-6">
          <h2 className="mb-3 font-display text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Horários disponíveis
          </h2>
          {isLoading && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Carregando horários...
            </p>
          )}
          {error && <p className="text-sm text-destructive">Não foi possível carregar os horários. Tente novamente.</p>}
          {dia?.diaBloqueado && (
            <p className="rounded-xl bg-muted p-4 text-sm">A barbearia não atende neste dia. Escolha outra data.</p>
          )}
          {dia && !dia.diaBloqueado && (
            <div className="grid grid-cols-4 gap-2">
              {HORARIOS.map((h) => {
                const livre = estadoHorario(h)
                const ativo = reserva.horario === h
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={!livre}
                    aria-pressed={ativo}
                    aria-label={`${formatarHora(h)}${livre ? '' : ', ocupado'}`}
                    onClick={() => onChange({ horario: h })}
                    className={cn(
                      'h-11 rounded-xl border text-sm font-semibold transition-colors',
                      ativo && 'border-primary bg-primary text-primary-foreground',
                      !ativo && livre && 'bg-card hover:border-primary',
                      !livre && 'cursor-not-allowed border-transparent bg-muted text-muted-foreground/60 line-through',
                    )}
                  >
                    {formatarHora(h)}
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}

      <StickyFooter>
        <PrimaryButton type="button" disabled={!reserva.data || !horarioSelecionadoValido} onClick={onContinuar}>
          Continuar
        </PrimaryButton>
      </StickyFooter>
    </div>
  )
}
