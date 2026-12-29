import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE = 'gl_admin'
const DURACAO_MS = 1000 * 60 * 60 * 12

function segredo() {
  const senha = process.env.ADMIN_PASSWORD
  if (!senha) return null
  return `${senha}:${process.env.SUPABASE_JWT_SECRET ?? ''}`
}

function assinar(valor: string, chave: string) {
  return createHmac('sha256', chave).update(valor).digest('base64url')
}

function iguais(a: string, b: string) {
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

export function adminConfigurado() {
  return Boolean(process.env.ADMIN_PASSWORD)
}

export function senhaCorreta(senha: string) {
  const esperada = process.env.ADMIN_PASSWORD
  if (!esperada || typeof senha !== 'string') return false
  const h = (s: string) => createHmac('sha256', 'cmp').update(s).digest('hex')
  return iguais(h(senha), h(esperada))
}

export async function criarSessao() {
  const chave = segredo()
  if (!chave) throw new Error('ADMIN_PASSWORD não configurada')
  const exp = String(Date.now() + DURACAO_MS)
  const store = await cookies()
  store.set(COOKIE, `${exp}.${assinar(exp, chave)}`, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
    maxAge: DURACAO_MS / 1000,
  })
}

export async function encerrarSessao() {
  const store = await cookies()
  store.delete(COOKIE)
}

export async function isAdmin() {
  const chave = segredo()
  if (!chave) return false
  const store = await cookies()
  const valor = store.get(COOKIE)?.value
  if (!valor) return false
  const [exp, assinatura] = valor.split('.')
  if (!exp || !assinatura) return false
  if (!iguais(assinatura, assinar(exp, chave))) return false
  return Number(exp) > Date.now()
}
