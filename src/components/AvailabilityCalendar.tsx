import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import luxonPlugin from '@fullcalendar/luxon3'
import roLocale from '@fullcalendar/core/locales/ro'
import { api } from '../api/client'
import type { AvailabilitySlot } from '../api/types'
import { ErrorMessage, Loading } from './Status'

const states: Record<AvailabilitySlot['status'], { label: string; color: string }> = {
  free: { label: 'Liber', color: '#087044' },
  occupied: { label: 'Ocupat', color: '#a04413' },
  unavailable: { label: 'Indisponibil', color: '#475569' },
}

export default function AvailabilityCalendar({ facilityId }: { facilityId: number }) {
  const [week, setWeek] = useState('')
  const slots = useQuery({
    queryKey: ['availability', facilityId, week],
    queryFn: () => api.availability(facilityId, week),
    enabled: Boolean(week),
  })

  return <section className="card space-y-4 p-4 sm:p-6" aria-label="Program săptămânal">
    <h2 className="text-lg font-extrabold">Program săptămânal</h2>
    <p className="flex flex-wrap gap-3 text-sm">
      {Object.values(states).map(({ label, color }) => <span key={label} className="rounded px-2 py-1 text-white" style={{ backgroundColor: color }}>{label}</span>)}
    </p>
    {slots.isFetching && <Loading />}
    {slots.error && <ErrorMessage message={slots.error.message} />}
    <div className="overflow-x-auto">
      <div className="min-w-[42rem]">
        <FullCalendar
          plugins={[timeGridPlugin, luxonPlugin]}
          initialView="timeGridWeek"
          timeZone="Europe/Bucharest"
          locale={roLocale}
          firstDay={1}
          allDaySlot={false}
          headerToolbar={{ start: 'prev,next today', center: 'title', end: '' }}
          datesSet={range => setWeek(range.startStr.slice(0, 10))}
          events={slots.data?.map(slot => ({
            title: states[slot.status].label,
            start: slot.start,
            end: slot.end,
            color: states[slot.status].color,
          }))}
          height={650}
          nowIndicator
        />
      </div>
    </div>
  </section>
}
