import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../api/client'
import type { Booking } from '../api/types'
import BookingQuoteReview from './BookingQuoteReview'
import { ErrorMessage } from './Status'

export default function BookingActions({ booking, token, onChange, admin = false }: {
  booking: Booking
  token: string
  onChange: () => void
  admin?: boolean
}) {
  const [confirming, setConfirming] = useState(false)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [])
  const refresh = () => {
    setConfirming(false)
    quote.reset()
    onChange()
  }
  const waiting = booking.status === 'IN_LISTA_ASTEPTARE'
  const quote = useMutation({ mutationFn: () => api.offerQuote(booking.id, token) })
  const accept = useMutation({
    mutationFn: (accepted: boolean) => api.acceptOffer(booking.id, quote.data!, accepted, token),
    onSuccess: refresh,
    onError: () => quote.reset(),
  })
  const cancel = useMutation({
    mutationFn: () => {
      if (admin) return api.adminCancelBooking(booking.id, token)
      return waiting ? api.withdrawWaitlist(booking.id, token) : api.cancelBooking(booking.id, token)
    },
    onSuccess: refresh,
  })
  if ((admin && waiting) || (!waiting && booking.status !== 'CONFIRMATA')) return null
  if (new Date(booking.startTime).getTime() <= now && !waiting) return null

  const pending = cancel.isPending || accept.isPending || quote.isPending
  const offer = booking.offerExpiresAt && new Date(booking.offerExpiresAt).getTime() > now
  const action = waiting ? (offer ? 'Refuză oferta' : 'Retrage cererea') : 'Anulează rezervarea'
  const error = cancel.error ?? accept.error ?? quote.error
  return <div className="mt-4 space-y-3">
    {waiting && offer && <>
      <p>Ofertă valabilă până la {new Date(booking.offerExpiresAt!).toLocaleString('ro-RO')}.</p>
      {!quote.data && <button className="btn-primary" disabled={pending} onClick={() => { accept.reset(); quote.mutate() }}>Vezi costul ofertei</button>}
      {quote.data && <BookingQuoteReview quote={quote.data} pending={pending} onConfirm={accepted => accept.mutate(accepted)} />}
    </>}
    {confirming
      ? <div className="flex flex-wrap items-center gap-2">
        <button className="btn-danger" disabled={pending} onClick={() => cancel.mutate()}>Confirmă: {action.toLowerCase()}</button>
        <button className="btn-subtle" disabled={pending} onClick={() => setConfirming(false)}>Înapoi</button>
      </div>
      : <button className="btn-subtle" disabled={pending} onClick={() => setConfirming(true)}>{action}</button>}
    {error && <ErrorMessage message={error.message} />}
  </div>
}
