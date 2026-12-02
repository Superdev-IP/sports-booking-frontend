import type { Booking, Facility, FacilityInput, LoginResult, User } from './types'

// Vite injects VITE_API_URL at build time. Never put secrets in VITE_ variables.
const API_BASE = (import.meta.env.VITE_API_URL || 'https://api.ip.1ms.ro/api/v1').replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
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
    throw new ApiError(response.status, detail)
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
  createBooking: (facilityId: number, startTime: string, endTime: string, token: string) => request<Booking>('/bookings', { method: 'POST', body: JSON.stringify({ facilityId, startTime, endTime }) }, token),
}
