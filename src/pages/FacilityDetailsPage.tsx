import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, CalendarDays, MapPin, Users } from 'lucide-react'
import { api } from '../api/client'
import { ErrorMessage, Loading, Status } from '../components/Status'

export default function FacilityDetailsPage() {
  const { id } = useParams()
  const numericId = Number(id)
  const validId = Number.isInteger(numericId) && numericId > 0
  const facility = useQuery({queryKey:['facility', numericId],queryFn:()=>api.facility(numericId),enabled:validId})
  if (!validId) return <ErrorMessage message="Identificatorul facilității este invalid."/>
  if (facility.isPending) return <Loading />
  if (facility.error) return <ErrorMessage message={facility.error.message}/>
  const f = facility.data
  return <div className="space-y-6"><Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft size={17}/>Înapoi la catalog</Link>
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Detalii facilitate</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">{f.name}</h1><p className="mt-2 flex items-center gap-2 text-slate-500"><MapPin size={17}/>{f.location}</p></div><Status status={f.status}/></div>
    <section className="card p-6"><h2 className="mb-5 text-lg font-extrabold">Specificații și dotări</h2><div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Tip</p><p className="mt-1 font-bold">{f.type}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="flex items-center gap-1 text-xs text-slate-500"><Users size={14}/> Capacitate</p><p className="mt-1 font-bold">{f.capacity} persoane</p></div></div>{f.description&&<p className="mt-5 text-sm text-slate-600">{f.description}</p>}<h3 className="mt-6 font-bold">Dotări</h3>{f.amenities.length ? <div className="mt-3 flex flex-wrap gap-2">{f.amenities.map(item=><span key={item} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">{item}</span>)}</div>:<p className="mt-2 text-sm text-slate-500">Dotările nu sunt specificate.</p>}{f.usageConditions&&<p className="mt-5 text-sm text-slate-600">Condiții de utilizare: {f.usageConditions}</p>}<p className="mt-5 text-sm font-bold">Tarif orar: {f.hourlyPrice.toFixed(2)} RON</p></section>
    <section className="card p-6"><div className="flex items-center gap-2"><CalendarDays className="text-blue-600"/><h2 className="text-lg font-extrabold">Disponibilitate și rezervări</h2></div><div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><CalendarDays size={20} className="shrink-0"/><p>Rezervările online nu sunt disponibile momentan.</p></div><Link to="/rezervari" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600">Vezi rezervările</Link></section>
  </div>
}
