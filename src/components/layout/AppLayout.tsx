
import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Dumbbell,
  LayoutDashboard,
  MapPinned,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'

interface AppLayoutProps {
  children: ReactNode
}

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard, active: false },
  { label: 'Terenuri sportive', icon: MapPinned, active: true },
  { label: 'Rezervări', icon: CalendarDays, active: false },
  { label: 'Administrare', icon: Settings, active: false },
]

export default function AppLayout({ children }: AppLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      {menuOpen && (
        <button
          aria-label="Închide meniul"
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-67 flex-col bg-[#101b30] text-white transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500 p-2.5">
              <Dumbbell size={22} />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight">Campus Sports</p>
              <p className="text-xs text-slate-400">Booking Platform</p>
            </div>
          </div>
          <button
            className="lg:hidden"
            aria-label="Închide navigarea"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-4 px-3 text-xs font-semibold tracking-widest text-slate-500 uppercase">
            Workspace
          </p>

          <nav aria-label="Navigare principală" className="space-y-2">
            {navigation.map(({ label, icon: Icon, active }) => (
              <div
                key={label}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30'
                    : 'text-slate-400'
                }`}
              >
                <Icon size={19} />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight size={16} />}
              </div>
            ))}
          </nav>
          <p className="mt-4 px-3 text-xs leading-5 text-slate-500">
            Celelalte secțiuni vor fi activate în etapele următoare.
          </p>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex items-center gap-2 text-blue-300">
              <ShieldCheck size={18} />
              <span className="text-xs font-semibold">Development mode</span>
            </div>
            <p className="text-sm font-semibold">Superdev-IP</p>
            <p className="mt-1 text-xs text-slate-400">
              Campus Sports Booking MVP
            </p>
          </div>
        </div>
      </aside>

      <div className="lg:pl-67">
        <header className="sticky top-0 z-20 flex h-19 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:px-9">
          <div className="flex items-center gap-4">
            <button
              aria-label="Deschide meniul"
              className="text-slate-600 lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Management facilități
              </p>
              <p className="text-xs text-slate-400">
                Campus Sports Booking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:flex">
              <Activity size={14} />
              Demo local
            </div>
            <div className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              SD
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-350 px-5 py-8 md:px-9">
          {children}
        </main>
      </div>
    </div>
  )
}
