
import type { Facility } from '../types/facility'

export const mockFacilities: Facility[] = [
  {
    id: 1,
    nume: 'Arena Fotbal Campus',
    tip: 'Fotbal',
    capacitate: 22,
    locatie: 'Zona sportivă A',
    disponibil: true,
  },
  {
    id: 2,
    nume: 'Teren Tenis Central',
    tip: 'Tenis',
    capacitate: 4,
    locatie: 'Zona sportivă B',
    disponibil: true,
  },
  {
    id: 3,
    nume: 'Sala de Baschet',
    tip: 'Baschet',
    capacitate: 20,
    locatie: 'Sala Polivalentă',
    disponibil: false,
  },
  {
    id: 4,
    nume: 'Teren Volei Exterior',
    tip: 'Volei',
    capacitate: 12,
    locatie: 'Zona sportivă C',
    disponibil: true,
  },
]
