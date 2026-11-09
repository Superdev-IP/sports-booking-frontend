
import { z } from 'zod'

export const facilitySchema = z.object({
  nume: z.string().trim().min(2, 'Introdu cel puțin 2 caractere'),
  tip: z.string().min(1, 'Selectează tipul terenului'),
  capacitate: z.number().int().positive('Capacitatea trebuie să fie pozitivă'),
  locatie: z.string().trim().min(2, 'Introdu locația'),
  disponibil: z.boolean(),
})

export type FacilityInput = z.infer<typeof facilitySchema>

export interface Facility extends FacilityInput {
  id: number
}
