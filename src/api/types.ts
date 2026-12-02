export type FacilityStatus = 'DISPONIBILA' | 'INDISPONIBILA_INTRETINERE' | 'OCUPATA'
export interface FacilityInput { name: string; type: string; location: string; capacity: number; amenities: string[]; status: FacilityStatus; description?: string | null; usageConditions?: string | null; hourlyPrice?: number }
export interface Facility extends FacilityInput { id: number; hourlyPrice: number }
export interface User { id: number; name: string; email: string; role: 'ADMINISTRATOR' | 'STUDENT' | 'CADRU_DIDACTIC' | 'SEF_SEMIGRUPA' | 'UTILIZATOR_EXTERN' }
export interface LoginResult { accessToken: string; expiresIn: number; tokenType: string }
export interface Booking { id: number; facilityId: number; userId: number; startTime: string; endTime: string; status: string; tip_rezervare: string; cost_total: number }
