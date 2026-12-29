import Link from 'next/link'
import type { Metadata } from 'next'
import { Clock } from 'lucide-react'
import { BrandHeader } from '@/components/brand-header'
import { CATEGORIAS, LIMITE_PAGAMENTO_INTEGRAL, formatarDuracao, formatarPreco } from '@/lib/services'

export const metadata: Metadata = {
  title: 'Serviços e valores | GL do Corte Barbearia',
}

export default function ServicosPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <BrandHeader compacto titulo="Serviços e valores" voltarHref="/" />
      <main className="flex flex-1 flex-col gap-8 px-5 py-8">
        {CATEGORIAS.map((cat) => (
          <section key={cat.titulo} aria-labelledby={`cat-${cat.titulo}`} className="flex flex-col gap-3">
            <h2
              id={`cat-${cat.titulo}`}
              className="font-display text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground"
            >
              {cat.titulo}
            </h2>
            <ul className="flex flex-col divide-y rounded-2xl border bg-card">
              {cat.servicos.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex flex-col">
                    <span className="font-semibold">{s.nome}</span>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {formatarDuracao(s.duracao)}
                    </span>
                  </div>
                  <span className="font-display text-lg">{formatarPreco(s.preco)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="rounded-2xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
          {'O horário fica garantido com um sinal de '}
          <strong className="text-foreground">50% no Pix</strong>
          {', descontado do valor total. Para serviços de até '}
          <strong className="text-foreground">{formatarPreco(LIMITE_PAGAMENTO_INTEGRAL)}</strong>
          {' (como Barba e Pezinho), o pagamento é de 100% no Pix para garantir a reserva.'}
        </p>

        <Link
          href="/agendar"
          className="flex h-14 items-center justify-center rounded-2xl bg-primary font-display text-lg uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
        >
          Agendar agora
        </Link>
      </main>
    </div>
  )
}
