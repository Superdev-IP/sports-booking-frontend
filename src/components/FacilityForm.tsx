import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useState } from 'react'
import FacilityRulesFields from './FacilityRulesFields'
import { ErrorMessage } from './Status'
import { X } from 'lucide-react'
import type { Facility, FacilityInput, FacilityStatus } from '../api/types'

const schema = z.object({
  name: z.string().trim().min(2, 'Minimum 2 caractere').max(100),
  type: z.string().trim().min(1, 'Tip obligatoriu').max(50),
  location: z.string().trim().min(2, 'Locație obligatorie').max(150),
  capacity: z.number().int().positive('Capacitatea trebuie să fie pozitivă'),
  amenitiesText: z.string(),
  status: z.enum(['DISPONIBILA', 'INDISPONIBILA_INTRETINERE', 'OCUPATA']),
  description: z.string(), usageConditions: z.string(), hourlyPrice: z.number().min(0),
})
type FormValues = z.infer<typeof schema>
export default function FacilityForm({ facility, onClose, onSave, pending }: { facility: Facility | null; onClose: () => void; onSave: (data: FacilityInput) => Promise<void>; pending: boolean }) {
  const [hours, setHours] = useState(facility?.openingHours ?? null)
  const [priority, setPriority] = useState(facility?.priorityOrder ?? [])
  const [saveError, setSaveError] = useState('')
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: facility?.name ?? '', type: facility?.type ?? '', location: facility?.location ?? '',
      capacity: facility?.capacity ?? 1, amenitiesText: facility?.amenities.join(', ') ?? '',
      status: (facility?.status ?? 'DISPONIBILA') as FacilityStatus,
      description: facility?.description ?? '', usageConditions: facility?.usageConditions ?? '', hourlyPrice: facility?.hourlyPrice ?? 0,
    },
  })
  async function submit(values: FormValues) {
    if (hours?.some(interval => interval.opens >= interval.closes)) {
      setSaveError('Ora de închidere trebuie să fie după ora de deschidere.')
      return
    }
    setSaveError('')
    try {
      await onSave({
        name: values.name, type: values.type, location: values.location,
        capacity: values.capacity, status: values.status,
        amenities: values.amenitiesText.split(',').map(value => value.trim()).filter(Boolean),
        description: values.description || null, usageConditions: values.usageConditions || null,
        hourlyPrice: values.hourlyPrice, openingHours: hours, priorityOrder: priority,
      })
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Salvarea a eșuat.')
    }
  }
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/65 p-4" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section role="dialog" aria-modal="true" aria-labelledby="facility-form-title" className="my-4 w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"><div className="mb-6 flex justify-between gap-3"><div><p className="eyebrow">Administrare</p><h2 id="facility-form-title" className="mt-1 text-2xl font-extrabold">{facility ? 'Editează facilitatea' : 'Facilitate nouă'}</h2></div><button onClick={onClose} aria-label="Închide" className="self-start rounded-lg p-2 hover:bg-slate-100"><X/></button></div><form onSubmit={e=>void handleSubmit(submit)(e)} className="space-y-4">
    <div><label className="label" htmlFor="f-name">Denumire</label><input id="f-name" className="input" {...register('name')}/>{errors.name && <p className="field-error">{errors.name.message}</p>}</div>
    <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="f-type">Tip facilitate</label><input id="f-type" className="input" placeholder="Ex: Teren Fotbal" {...register('type')}/>{errors.type && <p className="field-error">{errors.type.message}</p>}</div><div><label className="label" htmlFor="f-capacity">Capacitate</label><input id="f-capacity" type="number" min="1" className="input" {...register('capacity', { valueAsNumber:true })}/>{errors.capacity && <p className="field-error">{errors.capacity.message}</p>}</div></div>
    <div><label className="label" htmlFor="f-location">Locație</label><input id="f-location" className="input" {...register('location')}/>{errors.location && <p className="field-error">{errors.location.message}</p>}</div>
    <div><label className="label" htmlFor="f-amenities">Dotări (separate prin virgulă)</label><textarea id="f-amenities" className="input min-h-22" placeholder="Vestiare, nocturnă, fileu..." {...register('amenitiesText')}/></div>
    <div><label className="label" htmlFor="f-description">Descriere</label><textarea id="f-description" className="input" {...register('description')}/></div>
    <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="f-conditions">Condiții de utilizare</label><input id="f-conditions" className="input" {...register('usageConditions')}/></div><div><label className="label" htmlFor="f-price">Tarif orar (RON)</label><input id="f-price" type="number" min="0" step="0.01" className="input" {...register('hourlyPrice', { valueAsNumber:true })}/></div></div>
    <div><label className="label" htmlFor="f-status">Stare facilitate</label><select id="f-status" className="input" {...register('status')}><option value="DISPONIBILA">Disponibilă</option><option value="OCUPATA">Ocupată</option><option value="INDISPONIBILA_INTRETINERE">În întreținere</option></select></div>
    <FacilityRulesFields hours={hours} setHours={setHours} priority={priority} setPriority={setPriority} />
    {saveError && <ErrorMessage message={saveError} />}
    <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={onClose} className="btn-subtle">Anulează</button><button disabled={pending} type="submit" className="btn-primary">{pending?'Se salvează...':'Salvează'}</button></div>
  </form></section></div>
}
