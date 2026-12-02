import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api, ApiError } from '../api/client'
import { bookingTypeLabels } from '../api/types'
import type { BookingInput, BookingQuote, BookingType, Equipment, Facility } from '../api/types'
import { ErrorMessage } from './Status'

const schema = z.object({
  facilityId: z.coerce.number<string>().int().positive(),
  startTime: z.string(),
  endTime: z.string(),
  type: z.enum(['ORE_DIDACTICE', 'CONCURS', 'UTILIZATOR_EXTERN']),
}).refine(data => new Date(data.startTime) < new Date(data.endTime), {
  path: ['endTime'],
  message: 'Ora de sfârșit trebuie să fie după ora de început.',
})

interface Props {
  token: string
  facilities: Facility[]
  equipment: Equipment[]
  bookingTypes: BookingType[]
  initialFacility: string
  onBooked: () => void
}

export default function BookingForm({ token, facilities, equipment, bookingTypes, initialFacility, onBooked }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { facilityId: initialFacility, type: bookingTypes[0], startTime: '', endTime: '' },
  })
  const [quantities, setQuantities] = useState<Record<number, number>>({})
  const [review, setReview] = useState<{ data: BookingInput; quote: BookingQuote } | null>(null)
  const [occupied, setOccupied] = useState<BookingInput | null>(null)
  const [accepted, setAccepted] = useState(false)
  const [notice, setNotice] = useState('')
  const quote = useMutation({
    mutationFn: async (data: BookingInput) => ({ data, quote: await api.quote(data, token) }),
    onSuccess: setReview,
    onError: (error, data) => {
      if (error instanceof ApiError && error.occupied) setOccupied(data)
    },
  })
  const confirm = useMutation({
    mutationFn: (data: BookingInput) => api.createBooking(data, token),
    onSuccess: () => {
      setReview(null)
      setNotice('Rezervarea a fost confirmată.')
      onBooked()
    },
    onError: (error, data) => {
      setReview(null)
      if (error instanceof ApiError && error.occupied) setOccupied(data)
    },
  })
  const waitlist = useMutation({
    mutationFn: (data: BookingInput) => api.joinWaitlist(data, token),
    onSuccess: () => {
      setOccupied(null)
      quote.reset()
      confirm.reset()
      setNotice('Cererea a fost adăugată pe lista de așteptare.')
      onBooked()
    },
  })
  const pending = quote.isPending || confirm.isPending || waitlist.isPending

  function clearReview() {
    setReview(null)
    setOccupied(null)
    setAccepted(false)
    setNotice('')
    quote.reset()
    confirm.reset()
    waitlist.reset()
  }

  const submit = handleSubmit(data => {
    clearReview()
    quote.mutate({
      facilityId: data.facilityId,
      tip_rezervare: data.type,
      startTime: new Date(data.startTime).toISOString(),
      endTime: new Date(data.endTime).toISOString(),
      equipment: Object.fromEntries(Object.entries(quantities).filter(([, quantity]) => quantity > 0)),
    })
  })

  return <section className="card space-y-4 p-6">
    <form onSubmit={submit} onChange={clearReview}>
      <fieldset disabled={pending} className="space-y-4">
        <label className="block"><span className="label">Facilitate</span>
          <select className="input" required {...register('facilityId')}>
            <option value="">Selectează facilitatea</option>
            {facilities.map(item => <option key={item.id} value={item.id}>{item.name} · {item.location}</option>)}
          </select>
        </label>
        <label className="block"><span className="label">Tipul rezervării</span>
          <select className="input" {...register('type')}>
            {bookingTypes.map(type => <option key={type} value={type}>{bookingTypeLabels[type]}</option>)}
          </select>
        </label>
        <p className="text-sm text-slate-500">Orele din formular sunt afișate în fusul orar al dispozitivului.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">De la</span><input className="input" type="datetime-local" required {...register('startTime')} /></label>
          <label><span className="label">Până la</span><input className="input" type="datetime-local" required {...register('endTime')} /></label>
        </div>
        {errors.endTime?.message && <ErrorMessage message={errors.endTime.message} />}
        {equipment.length > 0 && <div className="space-y-2">
          <h2 className="font-bold">Echipamente</h2>
          {equipment.map(item => <label key={item.id} className="flex items-center justify-between gap-4">
            <span>{item.name} · {item.costPerHour.toFixed(2)} RON/oră</span>
            <input aria-label={`Cantitate ${item.name}`} className="input max-w-24" type="number" min={0} max={item.stock} step={1}
              value={quantities[item.id] ?? 0} onChange={event => setQuantities(previous => ({ ...previous, [item.id]: Number(event.target.value) }))} />
          </label>)}
        </div>}
        <button className="btn-primary" type="submit">Calculează costul</button>
      </fieldset>
    </form>
    {review && <div className="space-y-3 rounded-xl bg-slate-50 p-4">
      <h2 className="font-bold">Cost estimat</h2>
      <dl className="grid grid-cols-2 gap-y-2 text-sm">
        <dt>Facilitate</dt><dd>{review.quote.base.toFixed(2)} RON</dd>
        <dt>Echipamente</dt><dd>{review.quote.equipment.toFixed(2)} RON</dd>
        <dt>Reducere</dt><dd>{review.quote.discount.toFixed(2)} RON</dd>
        <dt className="font-bold">Total</dt><dd className="font-bold">{review.quote.total.toFixed(2)} RON</dd>
      </dl>
      {review.quote.priorityWarning && <label className="flex gap-2 rounded-lg bg-amber-50 p-3">
        <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
        <span>{review.quote.priorityWarning} Am citit avertizarea.</span>
      </label>}
      <button type="button" className="btn-primary" disabled={pending || Boolean(review.quote.priorityWarning && !accepted)}
        onClick={() => confirm.mutate({ ...review.data, acceptPriority: accepted, expectedQuote: review.quote })}>Confirmă rezervarea</button>
    </div>}
    {occupied && <button type="button" className="btn-subtle" disabled={pending}
      onClick={() => waitlist.mutate({ ...occupied, equipment: {} })}>Înscrie-te pe lista de așteptare pentru facilitate</button>}
    {notice && <p role="status">{notice}</p>}
    {(waitlist.error ?? confirm.error ?? quote.error) && <ErrorMessage message={(waitlist.error ?? confirm.error ?? quote.error)!.message} />}
  </section>
}
