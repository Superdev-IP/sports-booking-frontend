import type { AvailabilitySlot, Booking, BookingInput, BookingQuote, BookingType, Equipment, Facility, FacilityInput, LoginResult, Membership, Notification, Subscription, User } from './types'
import { DEFAULT_API_URL } from './config'

// Vite injects VITE_API_URL at build time. Never put secrets in VITE_ variables.
const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly occupied: boolean
  constructor(status: number, message: string, occupied = false) {
    super(message)
    this.status = status
    this.occupied = occupied
    this.name = 'ApiError'
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    })
  } catch {
    throw new ApiError(0, 'Conexiunea la API nu este disponibilă. Verifică rețeaua sau CORS.')
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    let detail = `Eroare HTTP ${response.status}`
    if (body && typeof body === 'object' && 'detail' in body && typeof body.detail === 'string') detail = body.detail
    throw new ApiError(response.status, detail, response.headers.get('X-Booking-Conflict') === 'occupied')
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  facilities: (type?: string, location?: string) => {
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (location) params.set('location', location)
    const suffix = params.toString()
    return request<Facility[]>(`/facilities${suffix ? `?${suffix}` : ''}`)
  },
  facility: (id: number) => request<Facility>(`/facilities/${id}`),
  login: (email: string, password: string) => request<LoginResult>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string) => request<User>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  me: (token: string) => request<User>('/auth/me', {}, token),
  createFacility: (data: FacilityInput, token: string) => request<Facility>('/facilities', { method: 'POST', body: JSON.stringify(data) }, token),
  updateFacility: (id: number, data: FacilityInput, token: string) => request<Facility>(`/facilities/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  deleteFacility: (id: number, token: string) => request<void>(`/facilities/${id}`, { method: 'DELETE' }, token),
  bookings: (token: string) => request<Booking[]>('/bookings', {}, token),
  bookingTypes: (token: string) => request<BookingType[]>('/bookings/types', {}, token),
  availability: (id: number, week: string) => request<AvailabilitySlot[]>(`/facilities/${id}/availability?week=${week}`),
  equipment: () => request<Equipment[]>('/equipment'),
  subscriptions: () => request<Subscription[]>('/subscriptions'),
  quote: (data: BookingInput, token: string) => request<BookingQuote>('/bookings/quote', { method: 'POST', body: JSON.stringify(data) }, token),
  createBooking: (data: BookingInput, token: string) => request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(data) }, token),
  joinWaitlist: (data: BookingInput, token: string) => request<Booking>('/waitlist', { method: 'POST', body: JSON.stringify(data) }, token),
  cancelBooking: (id: number, token: string) => request<Booking>(`/bookings/${id}/cancel`, { method: 'POST' }, token),
  adminBookings: (token: string) => request<Booking[]>('/bookings/admin', {}, token),
  adminCancelBooking: (id: number, token: string) => request<Booking>(`/bookings/admin/${id}/cancel`, { method: 'POST' }, token),
  withdrawWaitlist: (id: number, token: string) => request<Booking>(`/waitlist/${id}/withdraw`, { method: 'POST' }, token),
  offerQuote: (id: number, token: string) => request<BookingQuote>(`/waitlist/${id}/quote`, {}, token),
  acceptOffer: (id: number, expectedQuote: BookingQuote, acceptPriority: boolean, token: string) =>
    request<Booking>(`/waitlist/${id}/accept`, { method: 'POST', body: JSON.stringify({ expectedQuote, acceptPriority }) }, token),
  memberships: (token: string) => request<Membership[]>('/subscriptions/mine', {}, token),
  subscribe: (id: number, token: string) => request<Membership>(`/subscriptions/${id}/subscribe`, { method: 'POST' }, token),
  unsubscribe: (id: number, token: string) => request<Membership>(`/subscriptions/mine/${id}/cancel`, { method: 'POST' }, token),
  adminPlans: (token: string) => request<Subscription[]>('/subscriptions/admin/plans', {}, token),
  savePlan: (data: Omit<Subscription, 'id'>, token: string, id?: number) =>
    request<Subscription>(id === undefined ? '/subscriptions' : `/subscriptions/${id}`,
      { method: id === undefined ? 'POST' : 'PUT', body: JSON.stringify(data) }, token),
  notifications: (token: string) => request<Notification[]>('/notifications', {}, token),
  readNotification: (id: number, token: string) => request<Notification>(`/notifications/${id}/read`, { method: 'POST' }, token),
  saveEquipment: (data: Omit<Equipment, 'id'>, token: string, id?: number) =>
    request<Equipment>(id === undefined ? '/equipment' : `/equipment/${id}`,
      { method: id === undefined ? 'POST' : 'PUT', body: JSON.stringify(data) }, token),
}
