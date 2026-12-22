import { Link, useLocation } from 'react-router-dom'
import { z } from 'zod'
import PageHeading from '../components/PageHeading'
import StatusMessage from '../components/StatusMessage'
import { formatDate, formatRupees } from '../utils/format'

const placedOrderSchema = z.object({
  id: z.string(),
  templeName: z.string(),
  counterName: z.string(),
  collectionDate: z.iso.date(),
  lines: z.array(
    z.object({ itemId: z.string(), name: z.string(), price: z.number(), quantity: z.number() }),
  ),
  total: z.number(),
})

export default function ConfirmationPage() {
  const { data: order } = placedOrderSchema.safeParse(useLocation().state)

  return (
    <>
      <PageHeading title="Order confirmation" />
      {order ? (
        <>
          <p className="mt-1 text-success">Your order is placed. Show the order number at the counter.</p>
          <div className="my-6 max-w-xl rounded-lg border border-line bg-surface px-4">
            <dl className="grid gap-4 py-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">Order number</dt>
                <dd className="text-xl font-semibold text-primary">{order.id}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Collection date</dt>
                <dd className="font-medium">{formatDate(order.collectionDate)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Collection counter</dt>
                <dd className="font-medium">{order.counterName}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Temple</dt>
                <dd className="font-medium">{order.templeName}</dd>
              </div>
            </dl>
            <ul role="list" className="border-t border-line py-4">
              {order.lines.map((line) => (
                <li key={line.itemId} className="flex justify-between gap-4 py-1">
                  <span>
                    {line.quantity} × {line.name}
                  </span>
                  <span>{formatRupees(line.price * line.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between border-t border-line py-4 text-lg font-semibold">
              <span>Total</span>
              <span>{formatRupees(order.total)}</span>
            </p>
          </div>
        </>
      ) : (
        <div className="my-6">
          <StatusMessage message="There is no order to show here. Place an order to see its confirmation." />
        </div>
      )}
      <Link to="/" className="inline-flex min-h-11 items-center font-medium text-primary underline">
        {order ? 'Order more prasadam' : 'Choose prasadam'}
      </Link>
    </>
  )
}
