export interface Customer {
  id: string
  naam: string
  adres: string
  postcode: string
  stad: string
  telefoon: string
  email: string
  btwNummer: string
  contactPersoon: string
}

export interface Document {
  type: "exploded-view" | "bedrading" | "handleiding" | "service-manual"
  label: string
  url: string
}

export interface Device {
  id: string
  customerId: string
  merk: string
  model: string
  serienummer: string
  type: string
  installatiedatum: string
  documenten: Document[]
}

export interface Part {
  id: string
  artikelCode: string
  omschrijving: string
  aantal: number
  teBestellen: boolean
  prioriteit: boolean
}

export interface FollowUp {
  id: string
  omschrijving: string
  prioriteit: "laag" | "normaal" | "hoog" | "dringend"
  vervalDatum: string
}

export type InterventieStatus =
  | "aangemeld"
  | "ter_plaatse"
  | "aan_het_werk"
  | "wacht_onderdelen"
  | "afgerond"

export interface Werkbon {
  klant: Customer | null
  toestel: Device | null
  status: InterventieStatus
  aankomstTijd: string
  werkStartTijd: string
  werkEindeTijd: string
  omschrijving: string
  onderdelen: Part[]
  opvolging: FollowUp[]
  fotos: string[]
  handtekening: string | null
}
