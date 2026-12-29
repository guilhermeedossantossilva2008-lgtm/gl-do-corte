export type Service = {
  id: string
  nome: string
  preco: number
  duracao: number
}

export type ServiceCategory = {
  titulo: string
  servicos: Service[]
}

export const CATEGORIAS: ServiceCategory[] = [
  {
    titulo: 'Cortes & Barba',
    servicos: [
      { id: 'corte', nome: 'Corte', preco: 20, duracao: 30 },
      { id: 'corte-pig', nome: 'Corte + Pig', preco: 25, duracao: 40 },
      { id: 'barba', nome: 'Barba', preco: 12, duracao: 20 },
      { id: 'pezinho', nome: 'Pezinho', preco: 5, duracao: 15 },
    ],
  },
  {
    titulo: 'Coloração Capilar',
    servicos: [
      { id: 'nevou', nome: 'Nevou', preco: 70, duracao: 90 },
      { id: 'reflexo', nome: 'Reflexo', preco: 65, duracao: 75 },
      { id: 'luzes', nome: 'Luzes', preco: 60, duracao: 60 },
    ],
  },
]

export const SERVICOS: Service[] = CATEGORIAS.flatMap((c) => c.servicos)

export const LIMITE_PAGAMENTO_INTEGRAL = 15
export const PERCENTUAL_SINAL = 0.5

export function calcularSinal(total: number) {
  if (total <= LIMITE_PAGAMENTO_INTEGRAL) return total
  return Math.round(total * PERCENTUAL_SINAL * 100) / 100
}
export const PIX_CHAVE = '71987964311'
export const WHATSAPP_BARBEARIA = '5571987964311'
export const INSTAGRAM_URL = 'https://instagram.com/gl_docorte_'
export const INSTAGRAM_HANDLE = '@gl_docorte_'
export const TIMEZONE = 'America/Bahia'
export const MAX_DIAS_ANTECEDENCIA = 60

export const HORARIOS: string[] = (() => {
  const lista: string[] = []
  for (let m = 9 * 60; m <= 19 * 60; m += 30) {
    lista.push(minutosParaHora(m))
  }
  return lista
})()

export function minutosParaHora(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function horaParaMinutos(hora: string) {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

export function formatarHora(hora: string) {
  return hora.slice(0, 5).replace(':', 'h')
}

export function formatarPreco(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatarDuracao(min: number) {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const r = min % 60
  return r ? `${h}h${String(r).padStart(2, '0')}` : `${h}h`
}

export function formatarData(iso: string, opts?: Intl.DateTimeFormatOptions) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('pt-BR', {
    timeZone: 'UTC',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    ...opts,
  })
}

export function formatarWhatsapp(digitos: string) {
  const d = digitos.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function calcularResumo(ids: string[]) {
  const itens = SERVICOS.filter((s) => ids.includes(s.id))
  const total = itens.reduce((acc, s) => acc + s.preco, 0)
  const duracao = itens.reduce((acc, s) => acc + s.duracao, 0)
  const sinal = calcularSinal(total)
  return { itens, total, duracao, sinal, restante: Math.max(total - sinal, 0), integral: sinal >= total }
}

export function agoraNoFuso() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? '00'
  return {
    data: `${get('year')}-${get('month')}-${get('day')}`,
    minutos: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

export function somarDias(iso: string, dias: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + dias))
  return dt.toISOString().slice(0, 10)
}

export type Intervalo = { inicio: number; fim: number }

export function horarioDisponivel(
  hora: string,
  duracao: number,
  ocupados: Intervalo[],
  bloqueados: string[],
) {
  const inicio = horaParaMinutos(hora)
  const fim = inicio + duracao
  if (bloqueados.some((b) => {
    const bm = horaParaMinutos(b)
    return bm >= inicio && bm < fim
  })) return false
  return !ocupados.some((o) => o.inicio < fim && o.fim > inicio)
}
