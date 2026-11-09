export type FacilityStatus = 'DISPONIBILA' | 'INDISPONIBILA_INTRETINERE' | 'OCUPATA'
export interface FacilityInput { name: string; type: string; location: string; capacity: number; amenities: string[]; status: FacilityStatus }
export interface Facility extends FacilityInput { id: number }
export interface Equipment { id: number; name: string; costPerHour: number; stock: number }
export interface User { id: number; name: string; email: string; role: 'ADMINISTRATOR' | 'STUDENT' | 'CADRU_DIDACTIC' | 'SEF_SEMIGRUPA' | 'UTILIZATOR_EXTERN' }
export interface LoginResult { accessToken: string; expiresIn: number; tokenType: string }
