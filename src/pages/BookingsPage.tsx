import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { bookingTypeLabels } from '../api/types'
import type { BookingType, User } from '../api/types'
import { useAuth } from '../auth/useAuth'
import BookingActions from '../components/BookingActions'
import BookingForm from '../components/BookingForm'
import { ErrorMessage, Loading } from '../components/Status'

export default function BookingsPage() {
  const { user, token } = useAuth()
  if (!user || !token) {
    return <section className="card p-8">
      <h1 className="text-2xl font-extrabold">Rezervările mele</h1>
      <p className="my-4 text-slate-500">Autentifică-te pentru a consulta sau crea rezervări.</p>
      <Link className="btn-primary" to="/login">Intră în cont</Link>
    </section>
  }
  return <MemberBookings key={user.id} user={user} token={token} />
}

function MemberBookings({ user, token }: { user: User; token: string }) {
  const [params] = useSearchParams()
  const client = useQueryClient()
  const facilities = useQuery({ queryKey: ['facilities'], queryFn: () => api.facilities() })
  const bookings = useQuery({ queryKey: ['bookings', user.id], queryFn: () => api.bookings(token), refetchInterval: 30_000 })
  const types = useQuery({ queryKey: ['booking-types', user.id], queryFn: () => api.bookingTypes(token) })
  const equipment = useQuery({ queryKey: ['equipment'], queryFn: api.equipment, enabled: Boolean(types.data?.length) })
  const selected = params.get('facilitate') ?? ''
  const initialFacility = facilities.data?.some(item => String(item.id) === selected) ? selected : ''
  const formError = facilities.error ?? types.error ?? equipment.error

  function refreshBookings() {
    void client.invalidateQueries({ queryKey: ['bookings', user.id] })
    void client.invalidateQueries({ queryKey: ['availability'] })
    void client.invalidateQueries({ queryKey: ['notifications', user.id] })
  }

  return <section className="mx-auto max-w-3xl space-y-6">
    <h1 className="text-3xl font-extrabold text-slate-900">Rezervările mele</h1>
    {formError && <ErrorMessage message={formError.message} />}
    {types.data?.length === 0 && <p>Poți consulta disponibilitatea în <Link className="font-bold text-blue-600" to="/">catalogul facilităților</Link>.</p>}
    {facilities.data && equipment.data && Boolean(types.data?.length) &&
      <BookingForm key={initialFacility} token={token} facilities={facilities.data} equipment={equipment.data}
        bookingTypes={types.data!} initialFacility={initialFacility} onBooked={refreshBookings} />}
    {bookings.isPending && <Loading />}
    {bookings.error && <ErrorMessage message={bookings.error.message} />}
    {bookings.data?.length === 0 && <p className="card p-6 text-slate-500">Nu ai încă rezervări.</p>}
    {bookings.data?.map(item => <article className="card p-5" key={item.id}>
      <h2 className="font-bold">{facilities.data?.find(f => f.id === item.facilityId)?.name ?? `Facilitate ${item.facilityId}`}</h2>
      <p className="mt-2 text-sm text-slate-500">{new Date(item.startTime).toLocaleString('ro-RO')} – {new Date(item.endTime).toLocaleString('ro-RO')}</p>
      <p className="mt-2 text-sm">{bookingTypeLabels[item.tip_rezervare as BookingType] ?? item.tip_rezervare} · {item.status === 'IN_LISTA_ASTEPTARE' ? 'Pe lista de așteptare' : item.status === 'ANULATA' ? 'Anulată' : item.status === 'FINALIZATA' ? 'Încheiată' : `${item.status} · ${item.cost_total.toFixed(2)} RON`}</p>
      <BookingActions booking={item} token={token} onChange={refreshBookings} />
    </article>)}
  </section>
}
