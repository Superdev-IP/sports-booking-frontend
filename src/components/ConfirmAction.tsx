import { useState } from 'react'

export function ConfirmAction({ label, pending, onConfirm }: {
  label: string
  pending: boolean
  onConfirm: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return confirming
    ? <div className="flex flex-wrap gap-2">
      <button className="btn-primary" disabled={pending} onClick={() => { setConfirming(false); onConfirm() }}>Confirmă {label.toLowerCase()}</button>
      <button className="btn-subtle" disabled={pending} onClick={() => setConfirming(false)}>Înapoi</button>
    </div>
    : <button className="btn-subtle" disabled={pending} onClick={() => setConfirming(true)}>{label}</button>
}
