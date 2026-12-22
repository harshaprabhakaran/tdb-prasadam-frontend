import { format } from 'date-fns'

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatRupees(amount: number) {
  return rupees.format(amount)
}

export function toDateValue(date: Date) {
  return format(date, 'yyyy-MM-dd')
}
