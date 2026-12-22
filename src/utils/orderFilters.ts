import { z } from 'zod'
import { orderStatuses } from '../api/types'

export const orderFiltersSchema = z.object({
  date: z.iso.date().optional().catch(undefined),
  status: z.enum(orderStatuses).optional().catch(undefined),
  phone: z
    .string()
    .default('')
    .transform((text) => text.replace(/[^\d+\s]/g, '')),
  page: z.coerce.number().int().min(1).catch(1),
})

export type OrderFilters = z.output<typeof orderFiltersSchema>

export function toPhoneDigits(text: string) {
  return text.replace(/^\s*\+91/, '').replace(/\D/g, '')
}
