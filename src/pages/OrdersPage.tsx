import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDebounce } from 'use-debounce'
import { useCancelOrderMutation, useGetOrdersQuery } from '../api/prasadamApi'
import type { Order } from '../api/types'
import ConfirmDialog from '../components/ConfirmDialog'
import OrderFilterBar from '../components/OrderFilterBar'
import OrdersTable from '../components/OrdersTable'
import PageHeading from '../components/PageHeading'
import StatusMessage from '../components/StatusMessage'
import { focusHeading } from '../utils/focusHeading'
import { orderFiltersSchema, toPhoneDigits } from '../utils/orderFilters'

const PAGE_SIZE = 10

const pageButton =
  'min-h-11 cursor-pointer rounded-md border border-muted px-4 font-medium aria-disabled:cursor-not-allowed aria-disabled:opacity-40'

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = orderFiltersSchema.parse(Object.fromEntries(searchParams))
  const { date, status, page } = filters
  const typedPhone = toPhoneDigits(filters.phone)
  const [settledPhone] = useDebounce(typedPhone, 300)
  const phone = typedPhone && settledPhone

  const { data, isError, isFetching, refetch } = useGetOrdersQuery({
    date,
    status,
    phone,
    page,
    pageSize: PAGE_SIZE,
  })
  const [cancelOrder, cancellation] = useCancelOrderMutation()
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null)
  const [cancelledId, setCancelledId] = useState('')

  const lastPage = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))
  const isWaiting = isFetching || phone !== typedPhone
  const isPastLastPage = !isWaiting && !isError && page > lastPage
  const isUpdating = isWaiting || isPastLastPage

  function updateParam(name: string, value: string, replace = false) {
    const next = new URLSearchParams(searchParams)
    next.delete('page')
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next, { replace })
    setCancelledId('')
  }

  useEffect(() => {
    if (!isPastLastPage) return
    const next = new URLSearchParams(searchParams)
    next.set('page', String(lastPage))
    setSearchParams(next, { replace: true })
  }, [isPastLastPage, lastPage, searchParams, setSearchParams])

  useEffect(() => {
    if (cancelledId && !isUpdating && document.activeElement === document.body) focusHeading()
  }, [cancelledId, isUpdating])

  function closeDialog() {
    setOrderToCancel(null)
    cancellation.reset()
  }

  async function confirmCancel() {
    if (!orderToCancel) return
    const { data: cancelledOrder } = await cancelOrder(orderToCancel.id)
    if (!cancelledOrder) return
    setCancelledId(cancelledOrder.id)
    closeDialog()
  }

  function renderOrders() {
    if (isError) return <StatusMessage message="We could not load the orders." onRetry={refetch} />
    if (!data) return <StatusMessage message="Loading orders…" />
    if (data.orders.length === 0) {
      return <StatusMessage message={isUpdating ? 'Loading orders…' : 'No orders match these filters.'} />
    }
    return (
      <>
        <OrdersTable
          orders={data.orders}
          isUpdating={isUpdating}
          onCancel={(order) => {
            setCancelledId('')
            setOrderToCancel(order)
          }}
        />
        <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            aria-disabled={page <= 1}
            onClick={() => page > 1 && updateParam('page', String(page - 1))}
            className={pageButton}
          >
            Previous
          </button>
          <span className="order-first w-full text-center sm:order-none sm:w-auto">
            Page {Math.min(page, lastPage)} of {lastPage} ({data.total} {data.total === 1 ? 'order' : 'orders'})
          </span>
          <button
            type="button"
            aria-disabled={page >= lastPage}
            onClick={() => page < lastPage && updateParam('page', String(page + 1))}
            className={pageButton}
          >
            Next
          </button>
        </nav>
      </>
    )
  }

  return (
    <>
      <PageHeading title="Orders" />
      <p className="mt-1 text-muted">Look up an order when a devotee comes to collect.</p>

      <OrderFilterBar
        filters={filters}
        onChange={(name, value) => updateParam(name, value, name !== 'status')}
        onClear={() => {
          setSearchParams({})
          setCancelledId('')
        }}
      />

      <p role="status" className="mb-3 min-h-6">
        {cancelledId && <span className="text-success">Order {cancelledId} is cancelled. </span>}
        {data && isUpdating && <span className="text-muted">Updating orders…</span>}
      </p>

      {renderOrders()}

      <ConfirmDialog
        open={orderToCancel !== null}
        title={`Cancel order ${orderToCancel?.id}?`}
        description={`This order is for ${orderToCancel?.devoteeName}. This cannot be undone.`}
        confirmLabel={cancellation.isLoading ? 'Cancelling…' : 'Cancel order'}
        cancelLabel="Keep order"
        isPending={cancellation.isLoading}
        error={cancellation.error && `We could not cancel the order. ${cancellation.error.message}`}
        onConfirm={confirmCancel}
        onClose={closeDialog}
      />
    </>
  )
}
