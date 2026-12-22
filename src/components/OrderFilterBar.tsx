import { orderStatuses } from '../api/types'
import type { OrderFilters } from '../utils/orderFilters'

const fieldClass = 'min-h-11 w-full min-w-0 rounded-md border border-muted bg-surface px-3 font-normal'

type OrderFilterBarProps = {
  filters: OrderFilters
  onChange: (name: 'date' | 'status' | 'phone', value: string) => void
  onClear: () => void
}

export default function OrderFilterBar({ filters, onChange, onClear }: OrderFilterBarProps) {
  return (
    <div className="my-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <label className="grid gap-1 font-medium">
        Collection date
        <input
          type="date"
          name="date"
          value={filters.date ?? ''}
          onChange={(event) => onChange('date', event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="grid gap-1 font-medium">
        Status
        <select
          name="status"
          value={filters.status ?? ''}
          onChange={(event) => onChange('status', event.target.value)}
          className={fieldClass}
        >
          <option value="">All</option>
          {orderStatuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 font-medium">
        Phone number
        <input
          type="search"
          inputMode="tel"
          autoComplete="off"
          name="phone"
          value={filters.phone}
          onChange={(event) => onChange('phone', event.target.value)}
          className={fieldClass}
        />
      </label>
      <button
        type="button"
        onClick={onClear}
        className="min-h-11 cursor-pointer rounded-md border border-muted px-4 font-medium"
      >
        Clear filters
      </button>
    </div>
  )
}
