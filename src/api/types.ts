export type FacilityStatus = 'DISPONIBILA' | 'INDISPONIBILA_INTRETINERE' | 'OCUPATA'
export interface FacilityInput { name: string; type: string; location: string; capacity: number; amenities: string[]; status: FacilityStatus; description?: string | null; usageConditions?: string | null; hourlyPrice?: number; openingHours?: OpeningHours[] | null; priorityOrder?: BookingType[] }
export interface Facility extends FacilityInput { id: number; hourlyPrice: number }
export interface User { id: number; name: string; email: string; role: 'ADMINISTRATOR' | 'STUDENT' | 'CADRU_DIDACTIC' | 'SEF_SEMIGRUPA' | 'UTILIZATOR_EXTERN' }
export interface LoginResult { accessToken: string; expiresIn: number; tokenType: string }
export interface Booking { id: number; facilityId: number; userId: number; startTime: string; endTime: string; status: string; tip_rezervare: string; cost_total: number; offerExpiresAt?: string | null }

export const bookingTypeLabels = {
  ORE_DIDACTICE: 'Ore didactice',
  CONCURS: 'Concurs',
  UTILIZATOR_EXTERN: 'Rezervare externă',
}
export type BookingType = keyof typeof bookingTypeLabels
export interface OpeningHours { weekday: number; opens: string; closes: string }
export interface AvailabilitySlot { start: string; end: string; status: 'free' | 'occupied' | 'unavailable' }
export interface Equipment { id: number; name: string; costPerHour: number; stock: number }
export interface BookingInput {
  facilityId: number
  startTime: string
  endTime: string
  tip_rezervare: BookingType
  equipment: Record<number, number>
  acceptPriority?: boolean
  expectedQuote?: BookingQuote
}
export interface BookingQuote {
  base: number
  equipment: number
  discount: number
  total: number
  priorityWarning: string | null
}
export interface Subscription { id: number; name: string; conditions: string; price: number; durationDays: number; discountPercent: number; active: boolean }

export interface Membership {
  id: number
  planId: number
  name: string
  conditions: string
  price: number
  discountPercent: number
  startedAt: string
  endsAt: string
  status: 'active' | 'expired' | 'cancelled'
}

export interface Notification {
  id: number
  bookingId: number | null
  message: string
  createdAt: string
  readAt: string | null
}
