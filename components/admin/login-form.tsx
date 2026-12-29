'use client'

import { useActionState } from 'react'
import { Loader2, Lock } from 'lucide-react'
import { entrar, type EstadoLogin } from '@/app/admin/actions'

export function LoginForm() {
  const [estado, acao, pendente] = useActionState<EstadoLogin, FormData>(entrar, {})

  return (
    <form action={acao} className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl uppercase tracking-wide">Acesso restrito</h2>
          <p className="text-sm text-muted-foreground">Área exclusiva do barbeiro.</p>
        </div>
      </div>
      <label htmlFor="senha" className="text-sm font-semibold">
        Senha
      </label>
      <input
        id="senha"
        name="senha"
        type="password"
        autoComplete="current-password"
        required
        className="h-12 rounded-xl border border-input bg-background px-4 outline-none focus:border-primary"
      />
      {estado.erro && (
        <p role="alert" className="text-sm text-destructive">
          {estado.erro}
        </p>
      )}
      <button
        type="submit"
        disabled={pendente}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-display uppercase tracking-wide text-primary-foreground disabled:opacity-50"
      >
        {pendente && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Entrar
      </button>
    </form>
  )
}
