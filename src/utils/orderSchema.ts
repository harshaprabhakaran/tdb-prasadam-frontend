import { addDays } from 'date-fns'
import { z } from 'zod'
import { toDateValue } from './format'

export const MAX_DAYS_AHEAD = 30

export const orderSchema = z.object({
  devoteeName: z.string().trim().min(1, 'Enter your name.'),
  phone: z
    .string()
    .transform((value) => value.replace(/\s/g, '').replace(/^\+91/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.')),
  counterId: z.string().min(1, 'Choose a collection counter.'),
  collectionDate: z
    .string()
    .min(1, 'Choose a collection date.')
    .refine((date) => date >= toDateValue(new Date()), 'The collection date cannot be in the past.')
    .refine(
      (date) => date <= toDateValue(addDays(new Date(), MAX_DAYS_AHEAD)),
      `Choose a date within the next ${MAX_DAYS_AHEAD} days.`,
    ),
})
