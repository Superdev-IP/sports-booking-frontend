import { useState } from 'react'
import type { BookingQuote } from '../api/types'

export default function BookingQuoteReview({ quote, pending, onConfirm }: {
  quote: BookingQuote
  pending: boolean
  onConfirm: (accepted: boolean) => void
}) {
  const [accepted, setAccepted] = useState(false)
  return <div className="space-y-3 rounded-xl bg-slate-50 p-4">
    <h3 className="font-bold">Cost estimat</h3>
    <dl className="grid grid-cols-2 gap-y-2 text-sm">
      <dt>Facilitate</dt><dd>{quote.base.toFixed(2)} RON</dd>
      <dt>Echipamente</dt><dd>{quote.equipment.toFixed(2)} RON</dd>
      <dt>Reducere</dt><dd>{quote.discount.toFixed(2)} RON</dd>
      <dt className="font-bold">Total</dt><dd className="font-bold">{quote.total.toFixed(2)} RON</dd>
    </dl>
    {quote.priorityWarning && <label className="flex gap-2 rounded-lg bg-amber-50 p-3">
      <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
      <span>{quote.priorityWarning} Am citit avertizarea.</span>
    </label>}
    <button type="button" className="btn-primary" disabled={pending || Boolean(quote.priorityWarning && !accepted)}
      onClick={() => onConfirm(accepted)}>Confirmă rezervarea</button>
  </div>
}
