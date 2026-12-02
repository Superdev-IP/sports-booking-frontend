// @vitest-environment jsdom
import { fireEvent, render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import { api, ApiError } from '../api/client'
import BookingForm from './BookingForm'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderForm() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const onBooked = vi.fn()
  render(<QueryClientProvider client={client}>
    <BookingForm token="session" facilities={[{
      id: 1, name: 'Sala', location: 'Campus', type: 'Sală', capacity: 20,
      amenities: [], status: 'DISPONIBILA', hourlyPrice: 25,
    }]} equipment={[{ id: 2, name: 'Minge', stock: 3, costPerHour: 5 }]}
      bookingTypes={['UTILIZATOR_EXTERN']} initialFacility="1" onBooked={onBooked} />
  </QueryClientProvider>)
  fireEvent.change(screen.getByLabelText('De la'), { target: { value: '2035-01-01T10:00' } })
  fireEvent.change(screen.getByLabelText('Până la'), { target: { value: '2035-01-01T12:00' } })
  return onBooked
}

it('requires priority acknowledgment and confirms the reviewed equipment and price', async () => {
  const quote = { base: 50, equipment: 10, discount: 5, total: 55, priorityWarning: 'Prioritate inferioară.' }
  vi.spyOn(api, 'quote').mockResolvedValue(quote)
  const create = vi.spyOn(api, 'createBooking').mockResolvedValue({
    id: 1, facilityId: 1, userId: 1, startTime: '', endTime: '',
    status: 'CONFIRMATA', tip_rezervare: 'UTILIZATOR_EXTERN', cost_total: 55,
  })
  const onBooked = renderForm()
  const user = userEvent.setup()
  fireEvent.change(screen.getByLabelText('Cantitate Minge'), { target: { value: '1' } })
  await user.click(screen.getByRole('button', { name: 'Calculează costul' }))
  expect(await screen.findByText('55.00 RON')).toBeTruthy()
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Confirmă rezervarea' })
  expect(button.disabled).toBe(true)
  await user.click(screen.getByRole('checkbox'))
  await user.click(button)
  expect(create).toHaveBeenCalledWith(expect.objectContaining({
    acceptPriority: true, expectedQuote: quote, equipment: { 2: 1 },
  }), 'session')
  expect((await screen.findByRole('status')).textContent).toBe('Rezervarea a fost confirmată.')
  expect(onBooked).toHaveBeenCalledOnce()
})

it('offers the waitlist when the requested interval is occupied', async () => {
  vi.spyOn(api, 'quote').mockRejectedValue(new ApiError(409, 'Interval ocupat', true))
  renderForm()
  await userEvent.click(screen.getByRole('button', { name: 'Calculează costul' }))
  expect(await screen.findByRole('button', { name: /lista de așteptare/ })).toBeTruthy()
})
