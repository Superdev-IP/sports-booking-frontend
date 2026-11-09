import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { api } from '../api/client'
import FacilityTile from '../components/FacilityTile'
import { ErrorMessage, Loading } from '../components/Status'

export default function CatalogPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('Toate')
  const [location, setLocation] = useState('')
  const { data = [], isPending, error, refetch } = useQuery({ queryKey: ['facilities'], queryFn: () => api.facilities() })
  const types = useMemo(() => ['Toate', ...Array.from(new Set(data.map(item => item.type)))], [data])
  const result = data.filter(item => (type === 'Toate' || item.type === type) && `${item.name} ${item.type} ${item.location}`.toLocaleLowerCase('ro').includes(search.toLocaleLowerCase('ro')) && item.location.toLocaleLowerCase('ro').includes(location.toLocaleLowerCase('ro')))
  const free = data.filter(item => item.status === 'DISPONIBILA').length
  return <div>
    <div className="relative overflow-hidden rounded-3xl bg-[#101c32] px-7 py-10 text-white md:px-10 md:py-12"><div className="pointer-events-none absolute -right-18 -top-30 size-95 rounded-full bg-blue-600/20 blur-2xl"/><p className="mb-3 text-xs font-bold tracking-[.2em] text-blue-300 uppercase">Campus Sports Booking</p><h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">Spațiul tău pentru <span className="text-blue-400">sport în campus.</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 md:text-base">Explorează terenurile, sălile și facilitățile sportive. Vezi dotările, capacitatea și starea lor actuală.</p><div className="mt-7 flex flex-wrap gap-3 text-sm"><span className="rounded-full bg-white/10 px-4 py-2">{data.length} facilități</span><span className="rounded-full bg-white/10 px-4 py-2">{free} disponibile</span><span className="rounded-full bg-white/10 px-4 py-2">Facilități sportive</span></div></div>
    <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_180px_180px]"><label className="relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><span className="sr-only">Caută facilități</span><input className="input pl-10!" placeholder="Caută teren, sală, sport..." value={search} onChange={e=>setSearch(e.target.value)}/></label><label><span className="sr-only">Tip</span><select className="input" value={type} onChange={e=>setType(e.target.value)}>{types.map(x=><option key={x}>{x}</option>)}</select></label><label className="relative"><MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><span className="sr-only">Locație</span><input className="input pl-9!" placeholder="Filtru locație" value={location} onChange={e=>setLocation(e.target.value)}/></label></div>
    <div className="mb-5 mt-9 flex flex-wrap items-end justify-between gap-3"><div><div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-blue-600 uppercase"><SlidersHorizontal size={15}/>Catalog</div><h2 className="text-2xl font-extrabold">Facilități sportive</h2><p className="mt-1 text-sm text-slate-500">{result.length} rezultate disponibile în catalog</p></div></div>
    {isPending ? <Loading/> : error ? <div className="space-y-3"><ErrorMessage message={error.message}/><button className="btn-primary" onClick={() => void refetch()}>Reîncearcă</button></div> : result.length ? <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{result.map(f=><FacilityTile key={f.id} facility={f}/>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-15 text-center text-slate-500"><CheckCircle2 className="mx-auto mb-4 text-slate-300"/>Nu există facilități pentru filtrele selectate.</div>}
  </div>
}
