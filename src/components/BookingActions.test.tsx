// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import type { Booking } from '../api/types'
import BookingActions from './BookingActions'

const booking: Booking = {
  id: 12, facilityId: 1, userId: 2, startTime: '2099-01-01T10:00Z', endTime: '2099-01-01T11:00Z',
  status: 'CONFIRMATA', tip_rezervare: 'UTILIZATOR_EXTERN', cost_total: 20,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function show(data: Booking) {
  const client = new QueryClient()
  const refresh = vi.fn()
  render(<QueryClientProvider client={client}>
    <BookingActions booking={data} token="member-session" onChange={refresh} />
  </QueryClientProvider>)
  return refresh
}

it('cancels only after explicit confirmation', async () => {
  const cancel = vi.spyOn(api, 'cancelBooking').mockResolvedValue({ ...booking, status: 'ANULATA' })
  const refresh = show(booking)
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Anulează rezervarea' }))
  expect(cancel).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: /Confirmă.*anulează rezervarea/ }))
  expect(cancel).toHaveBeenCalledWith(12, 'member-session')
  await screen.findByRole('button', { name: 'Anulează rezervarea' })
  expect(refresh).toHaveBeenCalledOnce()
})

it('accepts a waitlist offer using its reviewed quote', async () => {
  const quote = { base: 20, equipment: 0, discount: 0, total: 20, priorityWarning: null }
  vi.spyOn(api, 'offerQuote').mockResolvedValue(quote)
  const accept = vi.spyOn(api, 'acceptOffer').mockResolvedValue(booking)
  show({ ...booking, status: 'IN_LISTA_ASTEPTARE', offerExpiresAt: '2099-01-01T09:00Z' })
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Vezi costul ofertei' }))
  await user.click(await screen.findByRole('button', { name: 'Confirmă rezervarea' }))
  expect(accept).toHaveBeenCalledWith(12, quote, false, 'member-session')
})
