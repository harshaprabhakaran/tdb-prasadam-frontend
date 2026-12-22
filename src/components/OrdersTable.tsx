import type { ReactNode } from 'react'
import type { Order, OrderStatus } from '../api/types'
import { formatDate, formatRupees } from '../utils/format'

const statusClass: Record<OrderStatus, string> = {
  Placed: 'bg-brass-light text-brass',
  Collected: 'border border-success text-success',
  Cancelled: 'border border-danger text-danger',
}

type CellProps = {
  label: string
  children: ReactNode
}

function Cell({ label, children }: CellProps) {
  return (
    <td role="cell" className="flex gap-3 py-1 lg:table-cell lg:px-3 lg:py-3">
      <span className="w-28 shrink-0 text-sm text-muted lg:hidden">{label}</span>
      <div className="min-w-0 break-words">{children}</div>
    </td>
  )
}

type OrdersTableProps = {
  orders: Order[]
  isUpdating: boolean
  onCancel: (order: Order) => void
}

export default function OrdersTable({ orders, isUpdating, onCancel }: OrdersTableProps) {
  return (
    <table
      role="table"
      aria-label="Orders"
      aria-busy={isUpdating}
      className="block w-full text-left aria-busy:opacity-60 lg:table lg:bg-surface"
    >
      <thead role="rowgroup" className="hidden border-b border-line text-sm text-muted lg:table-header-group">
        <tr role="row">
          {['Order number', 'Collection date', 'Devotee', 'Phone', 'Items', 'Total', 'Status', 'Action'].map(
            (heading) => (
              <th key={heading} role="columnheader" scope="col" className="px-3 py-3 font-medium">
                {heading}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody role="rowgroup" className="grid gap-3 lg:table-row-group">
        {orders.map((order) => (
          <tr
            role="row"
            key={order.id}
            className="block rounded-lg border border-line bg-surface p-4 align-top lg:table-row lg:rounded-none lg:border-0 lg:border-b"
          >
            <Cell label="Order number">
              <span className="font-semibold whitespace-nowrap text-primary">{order.id}</span>
            </Cell>
            <Cell label="Collection date">{formatDate(order.collectionDate)}</Cell>
            <Cell label="Devotee">{order.devoteeName}</Cell>
            <Cell label="Phone">{order.phone}</Cell>
            <Cell label="Items">
              {order.lines.map((line) => (
                <p key={line.itemId}>
                  {line.quantity}&nbsp;×&nbsp;{line.name}
                </p>
              ))}
            </Cell>
            <Cell label="Total">
              <span className="font-semibold">{formatRupees(order.total)}</span>
            </Cell>
            <Cell label="Status">
              <span className={`rounded px-2 py-0.5 text-sm font-medium ${statusClass[order.status]}`}>
                {order.status}
              </span>
            </Cell>
            <td role="cell" className="block lg:table-cell lg:px-3 lg:py-1">
              {order.status === 'Placed' && (
                <button
                  type="button"
                  aria-label={`Cancel order ${order.id}`}
                  aria-disabled={isUpdating}
                  onClick={() => !isUpdating && onCancel(order)}
                  className="min-h-11 cursor-pointer font-medium whitespace-nowrap text-danger underline aria-disabled:cursor-not-allowed"
                >
                  Cancel order
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
