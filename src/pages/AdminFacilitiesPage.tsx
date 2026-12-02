import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Plus, Pencil, Trash2, ShieldCheck } from 'lucide-react'
import { api } from '../api/client'
import type { Facility, FacilityInput } from '../api/types'
import { useAuth } from '../auth/useAuth'
import FacilityForm from '../components/FacilityForm'
import { ErrorMessage, Loading, Status } from '../components/Status'

export default function AdminFacilitiesPage() {
  const { user, token } = useAuth()
  const queryClient = useQueryClient()
  const { data, isPending, error } = useQuery({ queryKey: ['facilities'], queryFn: () => api.facilities(), enabled: user?.role === 'ADMINISTRATOR' })
  const [editing, setEditing] = useState<Facility | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Facility | null>(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const save = useMutation({ mutationFn: async (input: FacilityInput) => {
    if (!token) throw new Error('Autentificarea este necesară')
    return editing ? api.updateFacility(editing.id,input,token) : api.createFacility(input,token)
  }, onSuccess: async () => {await Promise.all(['facilities', 'facility', 'availability'].map(key => queryClient.invalidateQueries({ queryKey: [key] })));setFormOpen(false);setNotice('Facilitatea a fost salvată.');setActionError('')},onError: (e)=>setActionError(e.message) })
  const remove = useMutation({ mutationFn: async (id: number) => {if(!token) throw new Error('Autentificarea este necesară');return api.deleteFacility(id,token)},onSuccess:async()=>{await queryClient.invalidateQueries({queryKey:['facilities']});setDeleting(null);setNotice('Facilitatea a fost ștearsă.');setActionError('')},onError:(e)=>{setActionError(e.message);setDeleting(null)} })
  if (!user || user.role !== 'ADMINISTRATOR') return <div className="card p-8"><h1 className="text-xl font-bold">Acces restricționat</h1><p className="mt-3 text-slate-600">Operațiile de administrare necesită rolul ADMINISTRATOR.</p><Link to="/login" className="mt-4 inline-block font-bold text-blue-600">Autentificare</Link></div>
  return <div><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow"><ShieldCheck size={16}/> Panou administrator</p><h1 className="mt-2 text-3xl font-extrabold">Gestionare facilități</h1><p className="mt-2 text-sm text-slate-500">Adaugă, actualizează sau elimină facilități sportive.</p></div><button className="btn-primary" onClick={()=>{setEditing(null);setFormOpen(true);setActionError('')}}><Plus size={17}/> Adaugă facilitate</button></div>
    {notice && <div role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700"><CheckCircle2 size={18}/>{notice}</div>}
    {actionError && <div className="mb-4"><ErrorMessage message={actionError}/></div>}
    {isPending ? <Loading/>:error?<ErrorMessage message={error.message}/>:<div className="card overflow-x-auto"><table className="w-full min-w-175 text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="p-4">Facilitate</th><th className="p-4">Tip / locație</th><th className="p-4">Stare</th><th className="p-4">Acțiuni</th></tr></thead><tbody>{data?.map(item=><tr key={item.id} className="border-t border-slate-100"><td className="p-4 font-bold">{item.name}<p className="mt-1 text-xs font-normal text-slate-400">ID {item.id} • {item.capacity} persoane</p></td><td className="p-4 text-slate-600">{item.type}<p className="mt-1 text-xs text-slate-400">{item.location}</p></td><td className="p-4"><Status status={item.status}/></td><td className="p-4"><div className="flex gap-2"><button className="btn-subtle" onClick={()=>{setEditing(item);setFormOpen(true);setActionError('')}} aria-label={`Editează ${item.name}`}><Pencil size={16}/> Editează</button><button className="btn-danger" onClick={()=>setDeleting(item)} aria-label={`Șterge ${item.name}`}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}
    {formOpen && <FacilityForm key={editing?.id ?? 'new'} facility={editing} pending={save.isPending} onClose={()=>setFormOpen(false)} onSave={async data=>{await save.mutateAsync(data)}}/>}
    {deleting && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4"><div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md rounded-3xl bg-white p-7"><h2 id="delete-title" className="text-xl font-extrabold">Ștergi {deleting.name}?</h2><p className="mt-3 text-sm text-slate-600">Ștergerea este definitivă. Facilitățile cu rezervări asociate nu pot fi șterse.</p><div className="mt-6 flex justify-end gap-3"><button className="btn-subtle" onClick={()=>setDeleting(null)}>Anulează</button><button disabled={remove.isPending} className="btn-danger" onClick={()=>remove.mutate(deleting.id)}>{remove.isPending?'Se șterge...':'Confirmă ștergerea'}</button></div></div></div>}
  </div>
}
