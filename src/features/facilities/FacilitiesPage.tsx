
import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock3,
  Dumbbell,
  MapPinned,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import AppLayout from '../../components/layout/AppLayout'
import FacilityCard from './components/FacilityCard'
import FacilityForm from './components/FacilityForm'
import { mockFacilities } from './data/mockFacilities'
import type { Facility, FacilityInput } from './types/facility'

const filters = ['Toate', 'Fotbal', 'Tenis', 'Baschet', 'Volei', 'Altele']

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>(mockFacilities)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('Toate')
  const [formOpen, setFormOpen] = useState(false)
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Facility | null>(null)
  const [notice, setNotice] = useState('')

  const availableCount = facilities.filter((item) => item.disponibil).length

  const filteredFacilities = useMemo(() => {
    return facilities.filter((facility) => {
      const matchesSearch =
        `${facility.nume} ${facility.locatie} ${facility.tip}`
          .toLocaleLowerCase('ro')
          .includes(search.toLocaleLowerCase('ro'))

      const matchesType =
        activeFilter === 'Toate' || facility.tip === activeFilter

      return matchesSearch && matchesType
    })
  }, [facilities, search, activeFilter])

  function openCreate() {
    setEditingFacility(null)
    setFormOpen(true)
  }

  function openEdit(facility: Facility) {
    setEditingFacility(facility)
    setFormOpen(true)
  }

  function saveFacility(data: FacilityInput) {
    if (editingFacility) {
      const id = editingFacility.id
      setFacilities((current) =>
        current.map((item) => (item.id === id ? { ...data, id } : item))
      )
      setNotice('Terenul a fost actualizat cu succes.')
    } else {
      setFacilities((current) => [
        {
          ...data,
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
        },
        ...current,
      ])
      setNotice('Terenul a fost adăugat cu succes.')
    }

    setFormOpen(false)
    setEditingFacility(null)
  }

  function confirmDelete() {
    if (!deleteTarget) return

    setFacilities((current) =>
      current.filter((item) => item.id !== deleteTarget.id)
    )
    setDeleteTarget(null)
    setNotice('Terenul a fost șters.')
  }

  const stats = [
    {
      label: 'Total terenuri',
      value: facilities.length,
      icon: MapPinned,
      iconStyle: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Disponibile',
      value: availableCount,
      icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Indisponibile',
      value: facilities.length - availableCount,
      icon: Clock3,
      iconStyle: 'bg-amber-50 text-amber-600',
    },
  ]

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-600 uppercase">
            <Dumbbell size={15} />
            Campus Sports Management
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            Terenuri sportive
          </h1>
          <p className="mt-2 text-sm text-slate-500 md:text-base">
            Administrează facilitățile și disponibilitatea terenurilor din campus.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
        >
          <Plus size={19} />
          Adaugă teren
        </button>
      </div>

      {notice && (
        <div role="status" className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {notice}
          </div>
          <button onClick={() => setNotice('')} aria-label="Închide notificarea">
            <X size={17} />
          </button>
        </div>
      )}

      <section aria-label="Statistici terenuri" className="mb-9 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className={`rounded-2xl p-3.5 ${stat.iconStyle}`}>
                <Icon size={23} />
              </div>
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                  {stat.value}
                </p>
              </div>
            </div>
          )
        })}
      </section>

      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Catalog facilități
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredFacilities.length} rezultate afișate
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search
              size={19}
              className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Caută după nume sau locație..."
              aria-label="Caută terenuri"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
          <SlidersHorizontal size={17} className="mr-2 shrink-0 text-slate-400" />
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
              className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredFacilities.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredFacilities.map((facility) => (
              <FacilityCard
                key={facility.id}
                facility={facility}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <Search size={35} className="mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-bold text-slate-800">
              Nu am găsit terenuri
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Modifică filtrele sau adaugă o facilitate nouă.
            </p>
          </div>
        )}
      </section>

      {formOpen && (
        <FacilityForm
          key={editingFacility?.id ?? 'new'}
          facility={editingFacility}
          onSave={saveFacility}
          onClose={() => setFormOpen(false)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-description" className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <div className="mb-5 flex size-13 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <X size={25} />
            </div>

            <h2 id="delete-title" className="text-xl font-bold text-slate-900">
              Ștergi acest teren?
            </h2>
            <p id="delete-description" className="mt-3 text-sm leading-6 text-slate-500">
              Terenul <strong>{deleteTarget.nume}</strong> va fi eliminat din listă.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700"
              >
                Anulează
              </button>
              <button
                onClick={confirmDelete}
                className="cursor-pointer rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Șterge terenul
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
