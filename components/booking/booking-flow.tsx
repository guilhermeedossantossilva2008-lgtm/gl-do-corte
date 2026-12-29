'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { ProgressSteps } from './progress-steps'
import { StepServicos } from './step-servicos'
import { StepData } from './step-data'
import { StepDados } from './step-dados'
import { StepRevisao } from './step-revisao'
import { StepSinal } from './step-sinal'

export type Reserva = {
  servicos: string[]
  data: string | null
  horario: string | null
  nome: string
  whatsapp: string
}

const inicial: Reserva = { servicos: [], data: null, horario: null, nome: '', whatsapp: '' }

export function BookingFlow() {
  const [etapa, setEtapa] = useState(1)
  const [reserva, setReserva] = useState<Reserva>(inicial)

  const atualizar = (parcial: Partial<Reserva>) => setReserva((r) => ({ ...r, ...parcial }))
  const ir = (n: number) => {
    setEtapa(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <header className="header-curve-soft relative flex flex-col items-center gap-2 bg-primary px-5 pt-2 pb-10 text-primary-foreground">
        <div className="flex w-full items-center justify-between">
          {etapa === 1 || etapa === 5 ? (
            <Link
              href="/"
              aria-label="Voltar ao início"
              className="flex size-9 items-center justify-center rounded-full border border-primary-foreground/20 transition-colors hover:bg-primary-foreground/10"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => ir(etapa - 1)}
              aria-label="Etapa anterior"
              className="flex size-9 items-center justify-center rounded-full border border-primary-foreground/20 transition-colors hover:bg-primary-foreground/10"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
          )}
          <Link href="/" aria-label="GL do Corte - início">
            <Image src="/logo.png" alt="GL do Corte Barbearia" width={44} height={44} className="size-11 object-contain" />
          </Link>
          <span className="size-9" aria-hidden="true" />
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="font-display text-xl uppercase tracking-wide text-balance">Agendar horário</h1>
          <p className="text-xs leading-relaxed text-primary-foreground/60 text-pretty">
            Escolha o dia e o horário livres. O horário fica garantido com o sinal.
          </p>
        </div>
        <ProgressSteps etapa={etapa} />
      </header>

      <main className="flex flex-1 flex-col px-5 pt-6 pb-8">
        {etapa === 1 && (
          <StepServicos
            selecionados={reserva.servicos}
            onChange={(servicos) => atualizar({ servicos, horario: null })}
            onContinuar={() => ir(2)}
          />
        )}
        {etapa === 2 && (
          <StepData
            reserva={reserva}
            onChange={atualizar}
            onTrocar={() => ir(1)}
            onContinuar={() => ir(3)}
          />
        )}
        {etapa === 3 && <StepDados reserva={reserva} onChange={atualizar} onContinuar={() => ir(4)} />}
        {etapa === 4 && (
          <StepRevisao
            reserva={reserva}
            onConfirmado={() => ir(5)}
            onHorarioOcupado={() => {
              atualizar({ horario: null })
              ir(2)
            }}
          />
        )}
        {etapa === 5 && <StepSinal reserva={reserva} />}
      </main>
    </div>
  )
}
