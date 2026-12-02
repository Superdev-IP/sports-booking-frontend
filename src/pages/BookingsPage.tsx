import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage, Loading } from '../components/Status'

export default function BookingsPage() {
  const { user, token } = useAuth()
  const queryClient = useQueryClient()
  const facilities = useQuery({ queryKey: ['facilities'], queryFn: () => api.facilities() })
  const bookings = useQuery({ queryKey: ['bookings'], queryFn: () => api.bookings(token!), enabled: Boolean(token) })
  const [facilityId, setFacilityId] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const create = useMutation({
    mutationFn: () => api.createBooking(Number(facilityId), new Date(startTime).toISOString(), new Date(endTime).toISOString(), token!),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['bookings'] }); setStartTime(''); setEndTime('') },
  })
  if (!user || !token) return <section className="card p-8"><h1 className="text-2xl font-extrabold">Rezervările mele</h1><p className="my-4 text-slate-500">Autentifică-te pentru a consulta sau crea rezervări.</p><Link className="btn-primary" to="/login">Intră în cont</Link></section>
  return <section className="mx-auto max-w-3xl space-y-6">
    <div><h1 className="text-3xl font-extrabold text-slate-900">Rezervările mele</h1><p className="mt-2 text-slate-500">Alege o facilitate și intervalul dorit.</p></div>
    <form className="card space-y-4 p-6" onSubmit={event => { event.preventDefault(); create.mutate() }}>
      <label className="block"><span className="label">Facilitate</span><select className="input" required value={facilityId} onChange={event => setFacilityId(event.target.value)}><option value="">Selectează facilitatea</option>{facilities.data?.map(item => <option key={item.id} value={item.id}>{item.name} · {item.location}</option>)}</select></label>
      {facilities.error && <ErrorMessage message={facilities.error.message}/>}
      <div className="grid gap-4 sm:grid-cols-2"><label><span className="label">De la</span><input className="input" type="datetime-local" required value={startTime} onChange={event => setStartTime(event.target.value)}/></label><label><span className="label">Până la</span><input className="input" type="datetime-local" required value={endTime} onChange={event => setEndTime(event.target.value)}/></label></div>
      {create.error && <ErrorMessage message={create.error.message}/>}<button className="btn-primary" disabled={create.isPending}>{create.isPending ? 'Se rezervă...' : 'Creează rezervarea'}</button>
    </form>
    {bookings.isPending ? <Loading/> : bookings.error ? <ErrorMessage message={bookings.error.message}/> : bookings.data?.length ? <div className="space-y-3">{bookings.data.map(item => <article className="card p-5" key={item.id}><h2 className="font-bold">{facilities.data?.find(f => f.id === item.facilityId)?.name ?? `Facilitate ${item.facilityId}`}</h2><p className="mt-2 text-sm text-slate-500">{new Date(item.startTime).toLocaleString('ro-RO')} – {new Date(item.endTime).toLocaleString('ro-RO')}</p><p className="mt-2 text-sm">{item.status} · {item.cost_total.toFixed(2)} RON</p></article>)}</div> : <p className="card p-6 text-slate-500">Nu ai încă rezervări.</p>}
  </section>
}
