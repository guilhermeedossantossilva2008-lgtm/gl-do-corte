import type { Metadata } from 'next'
import { BookingFlow } from '@/components/booking/booking-flow'

export const metadata: Metadata = {
  title: 'Agendamento | GL do Corte Barbearia',
}

export default function AgendarPage() {
  return <BookingFlow />
}
