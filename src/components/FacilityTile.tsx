import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin, Users } from 'lucide-react'
import type { Facility } from '../api/types'
import { Status } from './Status'

const themes: Array<{ match: RegExp; emoji: string; bg: string }> = [
  { match: /tenis|zgura/i, emoji: '🎾', bg: 'from-amber-400 to-orange-600' },
  { match: /fotbal/i, emoji: '⚽', bg: 'from-emerald-500 to-teal-700' },
  { match: /baschet|polivalent/i, emoji: '🏀', bg: 'from-orange-500 to-rose-700' },
  { match: /bazin|inot|înot/i, emoji: '🏊', bg: 'from-cyan-500 to-blue-700' },
]
export default function FacilityTile({ facility }: { facility: Facility }) {
  const theme = themes.find(item => item.match.test(`${facility.name} ${facility.type}`)) ?? { emoji: '🏟️', bg: 'from-blue-500 to-indigo-700' }
  return <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
    <div className={`relative flex h-44 items-center justify-center overflow-hidden bg-linear-to-br ${theme.bg}`}><span className="absolute -right-15 -top-15 size-52 rounded-full border-32 border-white/10"/><span aria-hidden="true" className="text-7xl drop-shadow-xl">{theme.emoji}</span><span className="absolute right-4 top-4"><Status status={facility.status}/></span></div>
    <div className="p-5"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-blue-600">{facility.type}</p><h3 className="text-lg font-extrabold tracking-tight">{facility.name}</h3>
      <div className="mt-4 space-y-2 text-sm text-slate-500"><p className="flex items-center gap-2"><MapPin size={16}/>{facility.location}</p><p className="flex items-center gap-2"><Users size={16}/>{facility.capacity} persoane</p></div>
      <Link to={`/facilitati/${facility.id}`} className="mt-5 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold transition group-hover:bg-blue-600 group-hover:text-white">Detalii facilitate <ArrowUpRight size={17}/></Link>
    </div>
  </article>
}
