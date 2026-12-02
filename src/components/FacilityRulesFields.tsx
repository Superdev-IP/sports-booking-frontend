import { bookingTypeLabels } from '../api/types'
import type { BookingType, OpeningHours } from '../api/types'

const days = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică']
const bookingTypes = Object.keys(bookingTypeLabels) as BookingType[]

interface Props {
  hours: OpeningHours[] | null
  setHours: (hours: OpeningHours[] | null) => void
  priority: BookingType[]
  setPriority: (priority: BookingType[]) => void
}

export default function FacilityRulesFields({ hours, setHours, priority, setPriority }: Props) {
  function setDay(day: OpeningHours) {
    setHours([...hours!.filter(item => item.weekday !== day.weekday), day])
  }

  return <div className="space-y-4">
    <fieldset className="space-y-2">
      <legend className="font-bold">Program săptămânal</legend>
      <label className="flex gap-2">
        <input type="checkbox" checked={hours !== null} onChange={event => setHours(event.target.checked ? [] : null)} />
        Limitează programul în fusul orar al campusului
      </label>
      {hours !== null && days.map((day, weekday) => {
        const interval = hours.find(item => item.weekday === weekday)
        return <div key={day} className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-28 gap-2">
            <input type="checkbox" checked={Boolean(interval)} onChange={event => {
              if (event.target.checked) setDay({ weekday, opens: '08:00', closes: '20:00' })
              else setHours(hours.filter(item => item.weekday !== weekday))
            }} />
            {day}
          </label>
          {interval && <>
            <input className="input w-auto" aria-label={`${day} deschidere`} type="time" required
              value={interval.opens} onChange={event => setDay({ ...interval, opens: event.target.value })} />
            <input className="input w-auto" aria-label={`${day} închidere`} type="text" required
              pattern="([01][0-9]|2[0-3]):[0-5][0-9]|24:00" placeholder="HH:MM" size={5}
              value={interval.closes} onChange={event => setDay({ ...interval, closes: event.target.value })} />
          </>}
        </div>
      })}
    </fieldset>
    <fieldset className="space-y-2">
      <legend className="font-bold">Prioritatea rezervărilor</legend>
      <label className="flex gap-2">
        <input type="checkbox" checked={Boolean(priority.length)} onChange={event => setPriority(event.target.checked ? bookingTypes : [])} />
        Activează ordinea de prioritate
      </label>
      {priority.map((type, index) => <label className="block" key={index}>
        <span>Prioritatea {index + 1}</span>
        <select className="input" value={type} onChange={event => {
          const order = [...priority]
          const other = order.indexOf(event.target.value as BookingType)
          order[index] = order[other]
          order[other] = type
          setPriority(order)
        }}>
          {bookingTypes.map(option => <option key={option} value={option}>{bookingTypeLabels[option]}</option>)}
        </select>
      </label>)}
    </fieldset>
  </div>
}
