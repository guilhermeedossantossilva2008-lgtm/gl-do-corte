import Link from 'next/link'
import { CalendarClock, Camera, ChevronRight, Scissors } from 'lucide-react'
import { BrandHeader } from '@/components/brand-header'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/services'

const links = [
  {
    href: '/agendar',
    titulo: 'Agendamento',
    subtitulo: 'Reserve seu horário',
    Icone: CalendarClock,
    externo: false,
  },
  {
    href: '/servicos',
    titulo: 'Serviços e valores',
    subtitulo: 'Duração e valores',
    Icone: Scissors,
    externo: false,
  },
  {
    href: INSTAGRAM_URL,
    titulo: 'Meus trabalhos',
    subtitulo: 'Acompanhe no Instagram',
    Icone: Camera,
    externo: true,
  },
]

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <BrandHeader>
        <p className="mt-3 font-display text-lg uppercase tracking-widest text-primary-foreground/80">
          O seu estilo, o nosso corte!
        </p>
      </BrandHeader>

      <main className="flex flex-1 flex-col gap-3 px-5 py-8">
        {links.map(({ href, titulo, subtitulo, Icone, externo }, i) => {
          const conteudo = (
            <>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Icone className="size-5" aria-hidden="true" />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="font-display text-lg uppercase tracking-wide">{titulo}</span>
                <span className="text-sm text-muted-foreground">{subtitulo}</span>
              </span>
              <ChevronRight
                className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )
          const classe =
            'group flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm transition-all hover:border-primary hover:shadow-md animate-in fade-in slide-in-from-bottom-3 fill-mode-both'
          const style = { animationDelay: `${i * 90}ms`, animationDuration: '500ms' }
          return externo ? (
            <a key={titulo} href={href} target="_blank" rel="noopener noreferrer" className={classe} style={style}>
              {conteudo}
              <span className="sr-only">(abre o Instagram {INSTAGRAM_HANDLE} em nova aba)</span>
            </a>
          ) : (
            <Link key={titulo} href={href} className={classe} style={style}>
              {conteudo}
            </Link>
          )
        })}

        <footer className="mt-auto flex flex-col items-center gap-1 pt-10 text-center text-xs text-muted-foreground">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 font-semibold text-foreground hover:underline"
          >
            <Camera className="size-4" aria-hidden="true" />
            {INSTAGRAM_HANDLE}
          </a>
          <span>GL do Corte Barbearia</span>
        </footer>
      </main>
    </div>
  )
}
