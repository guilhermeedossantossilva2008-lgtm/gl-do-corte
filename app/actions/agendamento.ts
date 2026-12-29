'use server'

import { getSupabaseAdmin } from '@/lib/supabase/admin'
import {
  HORARIOS,
  MAX_DIAS_ANTECEDENCIA,
  SERVICOS,
  agoraNoFuso,
  calcularResumo,
  horaParaMinutos,
  somarDias,
} from '@/lib/services'

type Entrada = {
  servicos: string[]
  data: string
  horario: string
  nome: string
  whatsapp: string
}

export type ResultadoAgendamento =
  | { ok: true; id: string }
  | { ok: false; erro: string; horarioOcupado?: boolean }

export async function criarAgendamento(entrada: Entrada): Promise<ResultadoAgendamento> {
  if (!entrada || typeof entrada !== 'object') return { ok: false, erro: 'Dados inválidos.' }

  const ids = Array.isArray(entrada.servicos)
    ? Array.from(new Set(entrada.servicos.filter((s) => typeof s === 'string')))
    : []
  if (ids.length === 0 || ids.length > SERVICOS.length || !ids.every((id) => SERVICOS.some((s) => s.id === id))) {
    return { ok: false, erro: 'Selecione serviços válidos.' }
  }

  const nome = typeof entrada.nome === 'string' ? entrada.nome.trim().replace(/\s+/g, ' ') : ''
  if (nome.length < 3 || nome.length > 100) return { ok: false, erro: 'Informe seu nome completo.' }

  let whatsapp = typeof entrada.whatsapp === 'string' ? entrada.whatsapp.replace(/\D/g, '') : ''
  if (whatsapp.length === 10 || whatsapp.length === 11) whatsapp = `55${whatsapp}`
  if (!/^55\d{10,11}$/.test(whatsapp)) return { ok: false, erro: 'Informe um WhatsApp válido com DDD.' }

  const data = typeof entrada.data === 'string' ? entrada.data : ''
  const horario = typeof entrada.horario === 'string' ? entrada.horario : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !HORARIOS.includes(horario)) {
    return { ok: false, erro: 'Data ou horário inválido.' }
  }

  const agora = agoraNoFuso()
  if (data < agora.data || data > somarDias(agora.data, MAX_DIAS_ANTECEDENCIA)) {
    return { ok: false, erro: 'Escolha uma data dentro dos próximos dias.' }
  }
  if (data === agora.data && horaParaMinutos(horario) <= agora.minutos) {
    return { ok: false, erro: 'Esse horário já passou. Escolha outro.', horarioOcupado: true }
  }

  const { itens, total, duracao, sinal } = calcularResumo(ids)

  try {
    const supabase = getSupabaseAdmin()
    const { data: id, error } = await supabase.rpc('criar_agendamento', {
      p_nome: nome,
      p_whatsapp: whatsapp,
      p_servicos: itens.map((s) => ({ id: s.id, nome: s.nome, preco: s.preco, duracao: s.duracao })),
      p_data: data,
      p_horario: horario,
      p_duracao: duracao,
      p_total: total,
    })
    if (error) {
      if (error.message.includes('HORARIO_INDISPONIVEL') || error.message.includes('DIA_BLOQUEADO')) {
        return { ok: false, erro: 'Esse horário acabou de ficar indisponível. Escolha outro.', horarioOcupado: true }
      }
      console.error('[agendamento]', error.message)
      return { ok: false, erro: 'Não foi possível concluir o agendamento. Tente novamente.' }
    }
    const { error: erroSinal } = await supabase
      .from('agendamentos')
      .update({ sinal })
      .eq('id', id as string)
    if (erroSinal) console.error('[agendamento:sinal]', erroSinal.message)
    return { ok: true, id: id as string }
  } catch (e) {
    console.error('[agendamento]', e)
    return { ok: false, erro: 'Não foi possível concluir o agendamento. Tente novamente.' }
  }
}
