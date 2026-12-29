import { Trash2 } from 'lucide-react'
import { criarBloqueio, removerBloqueio } from '@/app/admin/actions'
import { HORARIOS, formatarData, formatarHora } from '@/lib/services'

export type Bloqueio = { id: string; data: string; horario: string | null; motivo: string | null }

export function BloqueiosPanel({ bloqueios, dataInicial }: { bloqueios: Bloqueio[]; dataInicial: string }) {
  return (
    <section aria-labelledby="bloq-titulo" className="flex flex-col gap-4">
      <h2 id="bloq-titulo" className="font-display text-xl uppercase tracking-wide">
        Folgas e bloqueios
      </h2>

      <form action={criarBloqueio} className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="b-data" className="text-sm font-semibold">
              Data
            </label>
            <input
              id="b-data"
              type="date"
              name="data"
              required
              defaultValue={dataInicial}
              className="h-11 rounded-xl border border-input bg-background px-3"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="b-hora" className="text-sm font-semibold">
              Horário
            </label>
            <select id="b-hora" name="horario" className="h-11 rounded-xl border border-input bg-background px-3">
              <option value="dia">Dia inteiro</option>
              {HORARIOS.map((h) => (
                <option key={h} value={h}>
                  {formatarHora(h)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-motivo" className="text-sm font-semibold">
            Motivo (opcional)
          </label>
          <input
            id="b-motivo"
            name="motivo"
            maxLength={120}
            placeholder="Ex.: Folga, compromisso..."
            className="h-11 rounded-xl border border-input bg-background px-3"
          />
        </div>
        <button
          type="submit"
          className="h-11 rounded-xl bg-primary font-display uppercase tracking-wide text-primary-foreground hover:opacity-90"
        >
          Bloquear
        </button>
      </form>

      {bloqueios.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum bloqueio futuro.</p>
      ) : (
        <ul className="flex flex-col divide-y rounded-2xl border bg-card">
          {bloqueios.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-3 p-4">
              <div className="flex flex-col">
                <span className="font-semibold capitalize">
                  {formatarData(b.data, { weekday: 'short', month: 'short' })}
                  {' · '}
                  {b.horario ? formatarHora(b.horario) : 'Dia inteiro'}
                </span>
                {b.motivo && <span className="text-sm text-muted-foreground">{b.motivo}</span>}
              </div>
              <form action={removerBloqueio}>
                <input type="hidden" name="id" value={b.id} />
                <button
                  type="submit"
                  aria-label="Remover bloqueio"
                  className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
