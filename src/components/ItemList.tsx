import type { Item } from '../api/types'
import { formatRupees } from '../utils/format'
import StatusMessage from './StatusMessage'

type ItemListProps = {
  items: Item[]
}

export default function ItemList({ items }: ItemListProps) {
  const activeItems = items.filter((item) => item.isActive)

  if (activeItems.length === 0) {
    return <StatusMessage message="This temple has no prasadam to order right now." />
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {activeItems.map((item) => (
        <li
          key={item.id}
          className="flex items-center justify-between gap-4 rounded-lg border border-line border-l-4 border-l-brass bg-surface p-4"
        >
          <span className="min-w-0 break-words font-medium">{item.name}</span>
          <span className="font-semibold text-primary">{formatRupees(item.price)}</span>
        </li>
      ))}
    </ul>
  )
}
