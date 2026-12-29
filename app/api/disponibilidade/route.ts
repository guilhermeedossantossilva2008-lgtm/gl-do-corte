import { NextResponse, type NextRequest } from 'next/server'
import { buscarDiasBloqueados, buscarDisponibilidadeDia } from '@/lib/agenda'

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/
const MES_RE = /^\d{4}-\d{2}$/

export async function GET(req: NextRequest) {
  const data = req.nextUrl.searchParams.get('data')
  const mes = req.nextUrl.searchParams.get('mes')

  try {
    if (data && DATA_RE.test(data)) {
      const resultado = await buscarDisponibilidadeDia(data)
      return NextResponse.json(resultado, { headers: { 'Cache-Control': 'no-store' } })
    }
    if (mes && MES_RE.test(mes)) {
      const [y, m] = mes.split('-').map(Number)
      const ultimo = new Date(Date.UTC(y, m, 0)).getUTCDate()
      const dias = await buscarDiasBloqueados(`${mes}-01`, `${mes}-${String(ultimo).padStart(2, '0')}`)
      return NextResponse.json({ dias }, { headers: { 'Cache-Control': 'no-store' } })
    }
    return NextResponse.json({ erro: 'Parâmetro inválido' }, { status: 400 })
  } catch (e) {
    console.error('[disponibilidade]', e)
    return NextResponse.json({ erro: 'Falha ao consultar agenda' }, { status: 500 })
  }
}
