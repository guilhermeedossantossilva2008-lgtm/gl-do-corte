import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const ETAPAS = ['Serviço', 'Data', 'Dados', 'Revisão', 'Sinal']

export function ProgressSteps({ etapa }: { etapa: number }) {
  return (
    <nav aria-label="Progresso do agendamento" className="w-full">
      <ol className="flex items-start justify-between">
        {ETAPAS.map((nome, i) => {
          const n = i + 1
          const feito = n < etapa
          const atual = n === etapa
          return (
            <li key={nome} className="relative flex flex-1 flex-col items-center gap-1">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-3.5 right-1/2 h-px w-full -translate-y-1/2',
                    n <= etapa ? 'bg-primary-foreground' : 'bg-primary-foreground/25',
                  )}
                />
              )}
              <span
                aria-current={atual ? 'step' : undefined}
                className={cn(
                  'relative z-10 flex size-7 items-center justify-center rounded-full border text-xs font-bold transition-colors',
                  atual && 'border-primary-foreground bg-primary-foreground text-primary',
                  feito && 'border-primary-foreground bg-primary text-primary-foreground',
                  !atual && !feito && 'border-primary-foreground/30 bg-primary text-primary-foreground/50',
                )}
              >
                {feito ? <Check className="size-4" aria-hidden="true" /> : n}
              </span>
              <span
                className={cn(
                  'text-[11px] font-semibold uppercase tracking-wide',
                  atual ? 'text-primary-foreground' : 'text-primary-foreground/55',
                )}
              >
                {nome}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
