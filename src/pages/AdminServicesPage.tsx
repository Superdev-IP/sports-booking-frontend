import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import type { Equipment, Subscription } from '../api/types'
import { useAuth } from '../auth/useAuth'
import BookingActions from '../components/BookingActions'
import { ErrorMessage, Loading } from '../components/Status'

export default function AdminServicesPage() {
  const { user, token } = useAuth()
  if (user?.role !== 'ADMINISTRATOR' || !token) return <ErrorMessage message="Accesul necesită rolul de administrator." />
  return <AdminServices token={token} userId={user.id} />
}

function AdminServices({ token, userId }: { token: string; userId: number }) {
  const client = useQueryClient()
  const plansKey = ['admin-plans', userId]
  const bookingsKey = ['admin-bookings', userId]
  const plans = useQuery({ queryKey: plansKey, queryFn: () => api.adminPlans(token) })
  const equipment = useQuery({ queryKey: ['equipment'], queryFn: api.equipment })
  const bookings = useQuery({ queryKey: bookingsKey, queryFn: () => api.adminBookings(token) })

  const planMutation = useMutation({
    mutationFn: ({ data, id }: { data: Omit<Subscription, 'id'>; id?: number }) => api.savePlan(data, token, id),
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: plansKey }),
      client.invalidateQueries({ queryKey: ['subscriptions'] }),
    ]),
  })
  const equipmentMutation = useMutation({
    mutationFn: ({ data, id }: { data: Omit<Equipment, 'id'>; id?: number }) => api.saveEquipment(data, token, id),
    onSuccess: () => client.invalidateQueries({ queryKey: ['equipment'] }),
  })

  function savePlan(event: FormEvent<HTMLFormElement>, id?: number) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    planMutation.mutate({ id, data: {
      name: String(values.get('name')), conditions: String(values.get('conditions')),
      price: Number(values.get('price')), durationDays: Number(values.get('duration')),
      discountPercent: Number(values.get('discount')), active: values.has('active'),
    } }, { onSuccess: () => { if (id === undefined) form.reset() } })
  }

  function saveEquipment(event: FormEvent<HTMLFormElement>, id?: number) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    equipmentMutation.mutate({ id, data: {
      name: String(values.get('name')), costPerHour: Number(values.get('rate')), stock: Number(values.get('stock')),
    } }, { onSuccess: () => { if (id === undefined) form.reset() } })
  }

  function refreshBookings() {
    for (const queryKey of [bookingsKey, ['bookings'], ['availability'], ['notifications']]) {
      void client.invalidateQueries({ queryKey })
    }
  }

  const error = plans.error ?? equipment.error ?? bookings.error ?? planMutation.error ?? equipmentMutation.error
  return <section className="space-y-8">
    <h1 className="text-3xl font-extrabold">Administrare rezervări și servicii</h1>
    {error && <ErrorMessage message={error.message} />}
    {(plans.isPending || equipment.isPending || bookings.isPending) && <Loading />}
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Planuri de abonament</h2>
      {[ ...(plans.data ?? []), undefined ].map(plan => <form key={plan?.id ?? 'new'} className="card p-4" onSubmit={event => savePlan(event, plan?.id)}>
        <fieldset disabled={planMutation.isPending} className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-3 font-bold">{plan ? 'Editează planul' : 'Plan nou'}</legend>
          <label>Denumire<input className="input" name="name" defaultValue={plan?.name} required maxLength={100} /></label>
          <label>Condiții<input className="input" name="conditions" defaultValue={plan?.conditions} required /></label>
          <label>Preț (RON)<input className="input" name="price" type="number" min="0" step="0.01" defaultValue={plan?.price ?? 0} required /></label>
          <label>Durată (zile)<input className="input" name="duration" type="number" min="1" max="3650" defaultValue={plan?.durationDays ?? 30} required /></label>
          <label>Reducere (%)<input className="input" name="discount" type="number" min="0" max="100" step="0.01" defaultValue={plan?.discountPercent ?? 0} required /></label>
          <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked={plan?.active ?? true} /> Publicat</label>
          <button className="btn-primary w-fit">Salvează planul</button>
        </fieldset>
      </form>)}
    </section>
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Inventar de echipamente</h2>
      {[ ...(equipment.data ?? []), undefined ].map(item => <form key={item?.id ?? 'new'} className="card p-4" onSubmit={event => saveEquipment(event, item?.id)}>
        <fieldset disabled={equipmentMutation.isPending} className="grid gap-3 sm:grid-cols-3">
          <legend className="mb-3 font-bold">{item ? 'Editează echipamentul' : 'Echipament nou'}</legend>
          <label>Denumire<input className="input" name="name" defaultValue={item?.name} required maxLength={100} /></label>
          <label>Tarif (RON/oră)<input className="input" name="rate" type="number" min="0" step="0.01" defaultValue={item?.costPerHour ?? 0} required /></label>
          <label>Stoc<input className="input" name="stock" type="number" min="0" defaultValue={item?.stock ?? 0} required /></label>
          <button className="btn-primary w-fit">Salvează echipamentul</button>
        </fieldset>
      </form>)}
    </section>
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Rezervări viitoare și lista de așteptare</h2>
      {bookings.data?.length === 0 && <p>Nu sunt rezervări sau cereri viitoare.</p>}
      {bookings.data?.map(booking => <article key={booking.id} className="card p-4">
        <p className="font-bold">Facilitate {booking.facilityId} · Utilizator {booking.userId}</p>
        <p>{new Date(booking.startTime).toLocaleString('ro-RO')} · {booking.status === 'IN_LISTA_ASTEPTARE' ? 'Pe lista de așteptare' : 'Confirmată'}</p>
        <BookingActions booking={booking} token={token} admin onChange={refreshBookings} />
      </article>)}
    </section>
  </section>
}
