import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { BrandHeader } from '@/components/brand-header'
import { LoginForm } from '@/components/admin/login-form'
import { AgendamentoCard, type Agendamento } from '@/components/admin/agendamento-card'
import { BloqueiosPanel, type Bloqueio } from '@/components/admin/bloqueios-panel'
import { adminConfigurado, isAdmin } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { agoraNoFuso, formatarData, formatarPreco, somarDias } from '@/lib/services'
import { sair } from './actions'

export const metadata: Metadata = {
  title: 'Painel | GL do Corte Barbearia',
  robots: { index: false, follow: false },
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ data?: string }> }) {
  const autenticado = await isAdmin()

  if (!autenticado) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
        <BrandHeader compacto titulo="Painel do barbeiro" voltarHref="/" />
        <main className="px-5 py-8">
          {adminConfigurado() ? (
            <LoginForm />
          ) : (
            <p className="rounded-2xl bg-muted p-4 text-sm">
              Defina a variável de ambiente ADMIN_PASSWORD para liberar o painel.
            </p>
          )}
        </main>
      </div>
    )
  }

  const { data: dataParam } = await searchParams
  const hoje = agoraNoFuso().data
  const data = dataParam && /^\d{4}-\d{2}-\d{2}$/.test(dataParam) ? dataParam : hoje

  const supabase = getSupabaseAdmin()
  const [ag, bl] = await Promise.all([
    supabase
      .from('agendamentos')
      .select('id, nome, whatsapp, servicos, horario, duracao_min, total, sinal, status')
      .eq('data', data)
      .order('horario'),
    supabase
      .from('bloqueios')
      .select('id, data, horario, motivo')
      .gte('data', hoje)
      .order('data')
      .order('horario', { nullsFirst: true })
      .limit(100),
  ])

  const agendamentos = (ag.data ?? []) as Agendamento[]
  const bloqueios = (bl.data ?? []) as Bloqueio[]
  const ativos = agendamentos.filter((a) => a.status !== 'cancelado')
  const previsto = ativos.reduce((acc, a) => acc + Number(a.total), 0)
  const pagos = agendamentos.filter((a) => a.status === 'pago').length

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <BrandHeader compacto titulo="Painel do barbeiro" voltarHref="/">
        <form action={sair} className="absolute top-5 right-4">
          <button
            type="submit"
            aria-label="Sair"
            className="flex size-10 items-center justify-center rounded-full border border-primary-foreground/20 hover:bg-primary-foreground/10"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </form>
      </BrandHeader>

      <main className="flex flex-col gap-8 px-5 py-8">
        <section aria-labelledby="dia-titulo" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/admin?data=${somarDias(data, -1)}`}
              aria-label="Dia anterior"
              className="flex size-10 items-center justify-center rounded-full border bg-card hover:border-primary"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </Link>
            <div className="flex flex-col items-center text-center">
              <h2 id="dia-titulo" className="font-display text-xl uppercase tracking-wide capitalize">
                {formatarData(data)}
              </h2>
              {data !== hoje && (
                <Link href="/admin" className="text-xs font-semibold underline">
                  Voltar para hoje
                </Link>
              )}
            </div>
            <Link
              href={`/admin?data=${somarDias(data, 1)}`}
              aria-label="Próximo dia"
              className="flex size-10 items-center justify-center rounded-full border bg-card hover:border-primary"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </Link>
          </div>

          <form className="flex gap-2" action="/admin">
            <label htmlFor="ir-data" className="sr-only">
              Ir para data
            </label>
            <input
              id="ir-data"
              type="date"
              name="data"
              defaultValue={data}
              className="h-11 flex-1 rounded-xl border border-input bg-card px-3"
            />
            <button type="submit" className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
              Ver
            </button>
          </form>

          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-primary p-3 text-primary-foreground">
              <dt className="text-[11px] uppercase tracking-widest text-primary-foreground/60">Agendados</dt>
              <dd className="font-display text-2xl">{ativos.length}</dd>
            </div>
            <div className="rounded-xl border bg-card p-3">
              <dt className="text-[11px] uppercase tracking-widest text-muted-foreground">Sinais pagos</dt>
              <dd className="font-display text-2xl">{pagos}</dd>
            </div>
            <div className="rounded-xl border bg-card p-3">
              <dt className="text-[11px] uppercase tracking-widest text-muted-foreground">Previsto</dt>
              <dd className="font-display text-xl">{formatarPreco(previsto)}</dd>
            </div>
          </dl>

          {ag.error && <p className="text-sm text-destructive">Erro ao carregar agendamentos.</p>}
          {agendamentos.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Nenhum agendamento neste dia.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {agendamentos.map((a) => (
                <AgendamentoCard key={a.id} agendamento={a} />
              ))}
            </ul>
          )}
        </section>

        <BloqueiosPanel bloqueios={bloqueios} dataInicial={data < hoje ? hoje : data} />
      </main>
    </div>
  )
}
