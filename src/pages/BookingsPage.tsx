import { CalendarDays } from 'lucide-react'

export default function BookingsPage() {
  return (
    <section className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold text-slate-900">Rezervările mele</h1>
      <div className="card mt-7 flex flex-col items-center px-6 py-14 text-center">
        <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
          <CalendarDays size={28} />
        </span>
        <h2 className="text-lg font-bold text-slate-900">Rezervările online nu sunt disponibile momentan</h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">Poți consulta între timp facilitățile sportive și dotările acestora.</p>
      </div>
    </section>
  )
}
