// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { AuthContext } from '../auth/AuthContext'
import SubscriptionsPage from './SubscriptionsPage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('activates and cancels a membership after confirmation', async () => {
  const plan = {
    id: 1, name: 'Lunar', conditions: 'Acces general', price: 75,
    durationDays: 30, discountPercent: 25, active: true,
  }
  const active = {
    id: 8, planId: 1, name: plan.name, conditions: plan.conditions, price: plan.price,
    discountPercent: 25, startedAt: '2099-01-01', endsAt: '2099-01-31', status: 'active' as const,
  }
  let memberships: Awaited<ReturnType<typeof api.memberships>> = []
  vi.spyOn(api, 'subscriptions').mockResolvedValue([plan])
  vi.spyOn(api, 'memberships').mockImplementation(async () => memberships)
  const subscribe = vi.spyOn(api, 'subscribe').mockImplementation(async () => {
    memberships = [active]
    return active
  })
  const unsubscribe = vi.spyOn(api, 'unsubscribe').mockImplementation(async () => {
    const cancelled = { ...active, status: 'cancelled' as const }
    memberships = [cancelled]
    return cancelled
  })
  const client = new QueryClient()
  render(<QueryClientProvider client={client}><MemoryRouter>
    <AuthContext.Provider value={{
      user: { id: 2, name: 'Student', email: 'student@example.com', role: 'STUDENT' },
      token: 'member', loading: false, login: vi.fn(), logout: vi.fn(),
    }}>
      <SubscriptionsPage />
    </AuthContext.Provider>
  </MemoryRouter></QueryClientProvider>)

  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Activează abonamentul' }))
  expect(subscribe).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Confirmă activează abonamentul' }))
  expect(subscribe).toHaveBeenCalledWith(1, 'member')
  await user.click(await screen.findByRole('button', { name: 'Anulează abonamentul' }))
  await user.click(screen.getByRole('button', { name: 'Confirmă anulează abonamentul' }))
  expect(unsubscribe).toHaveBeenCalledWith(8, 'member')
  expect(await screen.findByText('Lunar · Anulat')).toBeTruthy()
})
