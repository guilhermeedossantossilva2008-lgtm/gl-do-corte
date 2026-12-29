import { cn } from '@/lib/utils'

export function StepTitle({ titulo, descricao }: { titulo: string; descricao?: string }) {
  return (
    <div className="mb-5 flex flex-col gap-1">
      <h1 className="font-display text-2xl font-medium uppercase tracking-wide text-balance">{titulo}</h1>
      {descricao && <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{descricao}</p>}
    </div>
  )
}

export function PrimaryButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        'flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-display text-lg uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30',
        className,
      )}
    />
  )
}

export function StickyFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-2 bg-background/95 px-5 pt-4 pb-5 backdrop-blur">
      {children}
    </div>
  )
}
