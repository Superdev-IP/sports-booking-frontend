import { Link, NavLink, Outlet } from 'react-router-dom'
import { Bell, CalendarDays, CircleUserRound, Dumbbell, LayoutDashboard, LogOut, MapPin, Menu, ShieldCheck, Ticket, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { useState } from 'react'
import { useAuth } from '../auth/useAuth'

const nav = [
  { to: '/', label: 'Facilități', icon: MapPin },
  { to: '/rezervari', label: 'Rezervări', icon: CalendarDays },
  { to: '/abonamente', label: 'Abonamente', icon: Ticket },
  { to: '/cont', label: 'Contul meu', icon: CircleUserRound },
]
export default function Layout() {
  const { user, token, logout } = useAuth()
  const inbox = useQuery({
    queryKey: ['notifications', user?.id], queryFn: () => api.notifications(token!),
    enabled: Boolean(token), refetchInterval: 30_000,
  })
  const unread = inbox.data?.filter(item => !item.readAt).length ?? 0
  const [open, setOpen] = useState(false)
  return <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
    {open && <button aria-label="Închide meniul" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 w-68 bg-[#101c32] text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between border-b border-white/10 p-6">
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-blue-600"><Dumbbell size={23}/></span><span><strong className="block tracking-tight">Campus Sports</strong><small className="text-slate-400">Booking Platform</small></span></Link>
        <button aria-label="Închide navigarea" onClick={() => setOpen(false)} className="lg:hidden"><X /></button>
      </div>
      <div className="px-4 pt-8"><p className="mb-3 px-3 text-xs font-bold tracking-[.18em] text-slate-500 uppercase">Navigare</p><nav className="space-y-1">
        {nav.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}><Icon size={19}/>{label}</NavLink>)}
        {user?.role === 'ADMINISTRATOR' && <NavLink to="/admin/facilitati" onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}><LayoutDashboard size={19}/>Administrare</NavLink>}
        {user?.role === 'ADMINISTRATOR' && <NavLink to="/admin/servicii" onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10">
          <Ticket size={19}/>Gestionare servicii
        </NavLink>}
      </nav></div>
      <div className="absolute bottom-5 left-4 right-4 rounded-2xl border border-white/10 bg-white/5 p-4"><div className="mb-2 flex items-center gap-2 text-xs font-bold text-blue-300"><ShieldCheck size={17}/> Superdev-IP</div><p className="text-xs leading-5 text-slate-400">Facilități sportive universitare</p></div>
    </aside>
    <div className="lg:pl-68"><header className="sticky top-0 z-30 flex h-19 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:px-9">
      <div className="flex items-center gap-3"><button className="lg:hidden" aria-label="Deschide navigarea" onClick={() => setOpen(true)}><Menu /></button><Link to="/" className="text-sm font-bold text-slate-800">Campus Sports Booking</Link></div>
      <div className="flex items-center gap-3">{user ? <><Link to="/notificari" className="btn-subtle" aria-label={unread ? `Notificări (${unread} necitite)` : 'Notificări'}>
        <Bell size={18}/>{unread > 0 && <span>{unread}</span>}
      </Link><span className="hidden text-sm text-slate-600 sm:block">{user.name}</span><button onClick={logout} className="btn-subtle" title="Deconectare"><LogOut size={16}/><span className="hidden sm:inline">Ieșire</span></button></> : <Link to="/login" className="btn-primary">Autentificare</Link>}</div>
    </header><main className="mx-auto max-w-350 px-5 py-8 md:px-9"><Outlet /></main><footer className="mx-auto max-w-350 px-5 pb-8 text-xs text-slate-400 md:px-9">© Campus Sports Booking • Superdev-IP</footer></div>
  </div>
}
