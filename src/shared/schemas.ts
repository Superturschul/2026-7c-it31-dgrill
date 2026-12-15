import { z } from 'zod'

// Gemeinsame Typen für Frontend UND Backend (eine Quelle der Wahrheit).
// Tipp: Benenne "Item" in dein eigenes Thema um (z. B. Workout, Rezept, Spiel).

const dueDateSchema = z.string().trim().refine((value) => {
  if (value === '') return true

  const match = /^(\d{2})\.(\d{2})\.(\d{2})$/.exec(value)
  if (!match) return false

  const [, dayText, monthText, yearText] = match
  const day = Number(dayText)
  const month = Number(monthText)
  const year = 2000 + Number(yearText)
  const date = new Date(Date.UTC(year, month - 1, day))

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}, 'Datum muss gültig sein und dem Format TT.MM.JJ entsprechen')

export const itemInput = z.object({
  title: z.string().trim().min(1, 'Titel fehlt').max(80),
  category: z.string().trim().min(1).max(40).default('Allgemein'),
  note: z.string().trim().max(500).default(''),
  dueDate: dueDateSchema.default(''),
})

export const itemPatch = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  category: z.string().trim().min(1).max(40).optional(),
  note: z.string().trim().max(500).optional(),
  dueDate: dueDateSchema.optional(),
  done: z.boolean().optional(),
})

export type ItemInput = z.infer<typeof itemInput>
export type ItemPatch = z.infer<typeof itemPatch>

export interface Item {
  id: number
  title: string
  category: string
  note: string
  dueDate: string
  done: boolean
  createdAt: string
}
