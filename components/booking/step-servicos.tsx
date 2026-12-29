'use client'

import { Check, Clock } from 'lucide-react'
import { CATEGORIAS, calcularResumo, formatarDuracao, formatarPreco } from '@/lib/services'
import { cn } from '@/lib/utils'
import { PrimaryButton, StepTitle, StickyFooter } from './ui'

type Props = {
  selecionados: string[]
  onChange: (ids: string[]) => void
  onContinuar: () => void
}

export function StepServicos({ selecionados, onChange, onContinuar }: Props) {
  const { total, duracao, itens } = calcularResumo(selecionados)

  const alternar = (id: string) =>
    onChange(selecionados.includes(id) ? selecionados.filter((s) => s !== id) : [...selecionados, id])

  return (
    <div className="flex flex-1 flex-col">
      <StepTitle titulo="Escolha os serviços" descricao="Você pode selecionar mais de um serviço." />

      <div className="flex flex-col gap-6">
        {CATEGORIAS.map((cat) => (
          <fieldset key={cat.titulo} className="flex flex-col gap-2">
            <legend className="mb-2 font-display text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {cat.titulo}
            </legend>
            {cat.servicos.map((s) => {
              const ativo = selecionados.includes(s.id)
              return (
                <label
                  key={s.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-4 rounded-2xl border bg-card p-4 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    ativo ? 'border-primary shadow-md' : 'hover:border-foreground/30',
                  )}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={ativo}
                    onChange={() => alternar(s.id)}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors',
                      ativo ? 'border-primary bg-primary text-primary-foreground' : 'border-input',
                    )}
                  >
                    {ativo && <Check className="size-4" strokeWidth={3} />}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="font-semibold">{s.nome}</span>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {formatarDuracao(s.duracao)}
                    </span>
                  </span>
                  <span className="font-display text-lg">{formatarPreco(s.preco)}</span>
                </label>
              )
            })}
          </fieldset>
        ))}
      </div>

      <StickyFooter>
        {itens.length > 0 && (
          <p className="flex justify-between text-sm" aria-live="polite">
            <span className="text-muted-foreground">
              {itens.length} {itens.length === 1 ? 'serviço' : 'serviços'} · {formatarDuracao(duracao)}
            </span>
            <strong>{formatarPreco(total)}</strong>
          </p>
        )}
        <PrimaryButton type="button" disabled={itens.length === 0} onClick={onContinuar}>
          Escolher data
        </PrimaryButton>
      </StickyFooter>
    </div>
  )
}
