
import {
  ArrowUpRight,
  MapPin,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import type { Facility } from '../types/facility'

interface FacilityCardProps {
  facility: Facility
  onEdit: (facility: Facility) => void
  onDelete: (facility: Facility) => void
}

const sportStyles: Record<string, string> = {
  Fotbal: 'from-emerald-500 to-teal-700',
  Tenis: 'from-amber-400 to-orange-600',
  Baschet: 'from-orange-500 to-rose-700',
  Volei: 'from-sky-500 to-indigo-700',
}

const sportIcons: Record<string, string> = {
  Fotbal: '⚽',
  Tenis: '🎾',
  Baschet: '🏀',
  Volei: '🏐',
}

export default function FacilityCard({
  facility,
  onEdit,
  onDelete,
}: FacilityCardProps) {
  const gradient =
    sportStyles[facility.tip] ?? 'from-blue-500 to-indigo-700'

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70">
      <div
        className={`relative flex h-43 items-center justify-center overflow-hidden bg-linear-to-br ${gradient}`}
      >
        <div className="absolute -top-18 -right-12 size-56 rounded-full border-35 border-white/10" />
        <div className="absolute -bottom-20 -left-12 size-60 rounded-full border-35 border-white/10" />

        <span aria-hidden="true" className="relative text-7xl drop-shadow-xl">
          {sportIcons[facility.tip] ?? '🏟️'}
        </span>

        <span
          className={`absolute top-4 right-4 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
            facility.disponibil
              ? 'bg-white text-emerald-700'
              : 'bg-slate-900/80 text-white'
          }`}
        >
          {facility.disponibil ? '● Disponibil' : '● Indisponibil'}
        </span>
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold tracking-wide text-blue-600 uppercase">
              {facility.tip}
            </p>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              {facility.nume}
            </h3>
          </div>
          <ArrowUpRight className="mt-1 shrink-0 text-slate-300" size={19} />
        </div>

        <div className="space-y-2 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-slate-400" />
            {facility.locatie}
          </div>
          <div className="flex items-center gap-2">
            <Users size={16} className="text-slate-400" />
            Capacitate: {facility.capacitate} persoane
          </div>
        </div>

        <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
          <button
            onClick={() => onEdit(facility)}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <Pencil size={16} />
            Editează
          </button>

          <button
            onClick={() => onDelete(facility)}
            aria-label={`Șterge ${facility.nume}`}
            title="Șterge terenul"
            className="cursor-pointer rounded-xl border border-red-100 px-3 py-2.5 text-red-500 transition hover:bg-red-50"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    </article>
  )
}
