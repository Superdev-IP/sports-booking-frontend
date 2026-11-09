
import { X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  facilitySchema,
  type Facility,
  type FacilityInput,
} from '../types/facility'

interface FacilityFormProps {
  facility: Facility | null
  onSave: (data: FacilityInput) => void
  onClose: () => void
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-100'

const labelClass = 'mb-2 block text-sm font-semibold text-slate-700'

export default function FacilityForm({
  facility,
  onSave,
  onClose,
}: FacilityFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FacilityInput>({
    resolver: zodResolver(facilitySchema),
    defaultValues: facility ?? {
      nume: '',
      tip: '',
      capacitate: 1,
      locatie: '',
      disponibil: true,
    },
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="facility-form-title"
        className="my-auto w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-7 flex items-start justify-between">
          <div>
            <p className="mb-1 text-xs font-bold tracking-widest text-blue-600 uppercase">
              Management facilități
            </p>
            <h2
              id="facility-form-title"
              className="text-2xl font-bold text-slate-900"
            >
              {facility ? 'Editează terenul' : 'Adaugă teren nou'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Completează informațiile despre facilitate.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Închide formularul"
            className="cursor-pointer rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSave)} className="space-y-5">
          <div>
            <label htmlFor="facility-name" className={labelClass}>
              Denumirea terenului
            </label>
            <input
              id="facility-name"
              {...register('nume')}
              className={inputClass}
              placeholder="Ex: Arena Fotbal Campus"
            />
            {errors.nume && (
              <p className="mt-1 text-xs text-red-600">
                {errors.nume.message}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="facility-type" className={labelClass}>
                Tip sport
              </label>
              <select
                id="facility-type"
                {...register('tip')}
                className={inputClass}
              >
                <option value="">Selectează sportul</option>
                <option value="Fotbal">Fotbal</option>
                <option value="Tenis">Tenis</option>
                <option value="Baschet">Baschet</option>
                <option value="Volei">Volei</option>
                <option value="Altele">Altele</option>
              </select>
              {errors.tip && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.tip.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="facility-capacity" className={labelClass}>
                Capacitate
              </label>
              <input
                id="facility-capacity"
                type="number"
                min="1"
                {...register('capacitate', { valueAsNumber: true })}
                className={inputClass}
              />
              {errors.capacitate && (
                <p className="mt-1 text-xs text-red-600">
                  Introdu o capacitate validă.
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="facility-location" className={labelClass}>
              Locație
            </label>
            <input
              id="facility-location"
              {...register('locatie')}
              className={inputClass}
              placeholder="Ex: Zona sportivă A"
            />
            {errors.locatie && (
              <p className="mt-1 text-xs text-red-600">
                {errors.locatie.message}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              {...register('disponibil')}
              className="size-4 accent-blue-600"
            />
            Teren disponibil pentru utilizare
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Anulează
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-50"
            >
              {facility ? 'Salvează modificările' : 'Adaugă terenul'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
