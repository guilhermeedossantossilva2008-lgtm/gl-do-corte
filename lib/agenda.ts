import 'server-only'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { horaParaMinutos, type Intervalo } from '@/lib/services'

export async function buscarDisponibilidadeDia(data: string) {
  const supabase = getSupabaseAdmin()
  const [ag, bl] = await Promise.all([
    supabase
      .from('agendamentos')
      .select('horario, duracao_min')
      .eq('data', data)
      .neq('status', 'cancelado'),
    supabase.from('bloqueios').select('horario').eq('data', data),
  ])
  if (ag.error) throw ag.error
  if (bl.error) throw bl.error

  const ocupados: Intervalo[] = ag.data.map((a) => {
    const inicio = horaParaMinutos(a.horario)
    return { inicio, fim: inicio + a.duracao_min }
  })
  const diaBloqueado = bl.data.some((b) => b.horario === null)
  const bloqueados = bl.data
    .filter((b) => b.horario !== null)
    .map((b) => (b.horario as string).slice(0, 5))

  return { diaBloqueado, ocupados, bloqueados }
}

export async function buscarDiasBloqueados(inicio: string, fim: string) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bloqueios')
    .select('data')
    .is('horario', null)
    .gte('data', inicio)
    .lte('data', fim)
  if (error) throw error
  return Array.from(new Set(data.map((d) => d.data as string)))
}
