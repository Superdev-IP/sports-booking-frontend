import type { FacilityStatus } from '../api/types'
const labels: Record<FacilityStatus,string> = { DISPONIBILA: 'Disponibilă', OCUPATA: 'Ocupată', INDISPONIBILA_INTRETINERE: 'În întreținere' }
export function Status({ status }: { status: FacilityStatus }) {
  const style = status === 'DISPONIBILA' ? 'bg-emerald-50 text-emerald-700' : status === 'OCUPATA' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${style}`}><span aria-hidden="true" className="size-1.5 rounded-full bg-current"/>{labels[status]}</span>
}
export function ErrorMessage({ message }: { message: string }) { return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{message}</div> }
export function Loading() { return <div role="status" className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Se încarcă datele...</div> }
