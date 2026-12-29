import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  compacto?: boolean
  titulo?: string
  voltarHref?: string
  onVoltar?: () => void
  children?: React.ReactNode
}

export function BrandHeader({ compacto, titulo, voltarHref, children }: Props) {
  return (
    <header
      className={cn(
        'header-curve relative flex flex-col items-center bg-primary text-primary-foreground',
        compacto ? 'px-5 pt-5 pb-12' : 'px-6 pt-10 pb-16',
      )}
    >
      {voltarHref && (
        <Link
          href={voltarHref}
          className="absolute top-5 left-4 flex size-10 items-center justify-center rounded-full border border-primary-foreground/20 transition-colors hover:bg-primary-foreground/10"
          aria-label="Voltar"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
      )}
      <Image
        src="/logo.png"
        alt="GL do Corte Barbearia"
        width={compacto ? 72 : 208}
        height={compacto ? 72 : 208}
        priority
        className={cn('object-contain', compacto ? 'size-16' : 'size-52')}
      />
      {titulo && (
        <h1 className="mt-2 font-display text-2xl font-medium uppercase tracking-wide text-balance">{titulo}</h1>
      )}
      {children}
    </header>
  )
}
