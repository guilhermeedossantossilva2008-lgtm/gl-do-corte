import { Check, MessageCircle, RotateCcw, X } from 'lucide-react'
import { alterarStatus } from '@/app/admin/actions'
import { formatarDuracao, formatarHora, formatarPreco, formatarWhatsapp } from '@/lib/services'
import { cn } from '@/lib/utils'

export type Agendamento = {
  id: string
  nome: string
  whatsapp: string
  servicos: { id: string; nome: string }[]
  horario: string
  duracao_min: number
  total: number
  sinal: number
  status: 'pendente' | 'pago' | 'cancelado'
}

const ROTULO = {
  pendente: 'Sinal pendente',
  pago: 'Sinal pago',
  cancelado: 'Cancelado',
}

function BotaoStatus({
  id,
  status,
  children,
  className,
}: {
  id: string
  status: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <form action={alterarStatus} className="flex-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        className={cn(
          'flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-85',
          className,
        )}
      >
        {children}
      </button>
    </form>
  )
}

export function AgendamentoCard({ agendamento: a }: { agendamento: Agendamento }) {
  const local = a.whatsapp.startsWith('55') ? a.whatsapp.slice(2) : a.whatsapp
  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-2xl border bg-card p-4',
        a.status === 'cancelado' && 'opacity-60',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-lg text-primary-foreground">
            {formatarHora(a.horario)}
          </span>
          <div className="flex flex-col">
            <span className={cn('font-semibold', a.status === 'cancelado' && 'line-through')}>{a.nome}</span>
            <span className="text-sm text-muted-foreground">
              {a.servicos.map((s) => s.nome).join(' + ')} · {formatarDuracao(a.duracao_min)}
            </span>
            <span className="text-sm font-semibold">{formatarPreco(Number(a.total))}</span>
          </div>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
            a.status === 'pago' && 'bg-primary text-primary-foreground',
            a.status === 'pendente' && 'border border-foreground',
            a.status === 'cancelado' && 'bg-muted text-muted-foreground',
          )}
        >
          {ROTULO[a.status]}
        </span>
      </div>

      <a
        href={`https://wa.me/${a.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-fit items-center gap-1.5 text-sm font-semibold underline-offset-2 hover:underline"
      >
        <MessageCircle className="size-4" aria-hidden="true" />
        {formatarWhatsapp(local)}
      </a>

      <div className="flex gap-2">
        {a.status !== 'pago' && a.status !== 'cancelado' && (
          <BotaoStatus id={a.id} status="pago" className="bg-primary text-primary-foreground">
            <Check className="size-4" aria-hidden="true" /> Pago
          </BotaoStatus>
        )}
        {a.status !== 'cancelado' && (
          <BotaoStatus id={a.id} status="cancelado" className="border border-input bg-background">
            <X className="size-4" aria-hidden="true" /> Cancelar
          </BotaoStatus>
        )}
        {a.status !== 'pendente' && (
          <BotaoStatus id={a.id} status="pendente" className="border border-input bg-background">
            <RotateCcw className="size-4" aria-hidden="true" /> Voltar a pendente
          </BotaoStatus>
        )}
      </div>
    </li>
  )
}
