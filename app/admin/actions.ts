'use server'

import { revalidatePath } from 'next/cache'
import { criarSessao, encerrarSessao, isAdmin, senhaCorreta } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { HORARIOS } from '@/lib/services'

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/
const UUID_RE = /^[0-9a-f-]{36}$/i

export type EstadoLogin = { erro?: string }

export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const senha = form.get('senha')
  if (!process.env.ADMIN_PASSWORD) return { erro: 'Painel ainda não configurado.' }
  if (typeof senha !== 'string' || !senhaCorreta(senha)) {
    await new Promise((r) => setTimeout(r, 800))
    return { erro: 'Senha incorreta.' }
  }
  await criarSessao()
  revalidatePath('/admin')
  return {}
}

export async function sair() {
  await encerrarSessao()
  revalidatePath('/admin')
}

async function exigirAdmin() {
  if (!(await isAdmin())) throw new Error('Não autorizado')
}

export async function alterarStatus(form: FormData) {
  await exigirAdmin()
  const id = form.get('id')
  const status = form.get('status')
  if (typeof id !== 'string' || !UUID_RE.test(id)) return
  if (status !== 'pago' && status !== 'cancelado' && status !== 'pendente') return
  const { error } = await getSupabaseAdmin().from('agendamentos').update({ status }).eq('id', id)
  if (error) console.error('[admin] status', error.message)
  revalidatePath('/admin')
}

export async function criarBloqueio(form: FormData) {
  await exigirAdmin()
  const data = form.get('data')
  const horario = form.get('horario')
  const motivoRaw = form.get('motivo')
  if (typeof data !== 'string' || !DATA_RE.test(data)) return
  const hora = typeof horario === 'string' && horario !== 'dia' ? horario : null
  if (hora !== null && !HORARIOS.includes(hora)) return
  const motivo = typeof motivoRaw === 'string' && motivoRaw.trim() ? motivoRaw.trim().slice(0, 120) : null

  const supabase = getSupabaseAdmin()
  let q = supabase.from('bloqueios').select('id').eq('data', data)
  q = hora === null ? q.is('horario', null) : q.eq('horario', hora)
  const { data: existente } = await q.limit(1)
  if (existente && existente.length > 0) return

  const { error } = await supabase.from('bloqueios').insert({ data, horario: hora, motivo })
  if (error) console.error('[admin] bloqueio', error.message)
  revalidatePath('/admin')
}

export async function removerBloqueio(form: FormData) {
  await exigirAdmin()
  const id = form.get('id')
  if (typeof id !== 'string' || !UUID_RE.test(id)) return
  const { error } = await getSupabaseAdmin().from('bloqueios').delete().eq('id', id)
  if (error) console.error('[admin] remover bloqueio', error.message)
  revalidatePath('/admin')
}
