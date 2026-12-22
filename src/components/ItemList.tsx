import { useState } from 'react'
import { usePlaceOrder } from '../api/prasadamApi'
import type { Item, Temple } from '../api/types'
import { itemAdded, MAX_QUANTITY, selectCart } from '../store/cartSlice'
import { useAppDispatch, useAppSelector } from '../store/store'
import { formatRupees } from '../utils/format'
import ConfirmDialog from './ConfirmDialog'
import StatusMessage from './StatusMessage'

type ItemListProps = {
  temple: Temple
  items: Item[]
  search: string
}

export default function ItemList({ temple, items, search }: ItemListProps) {
  const dispatch = useAppDispatch()
  const cart = useAppSelector(selectCart)
  const { isPlacing } = usePlaceOrder()
  const [pendingItem, setPendingItem] = useState<Item | null>(null)
  const activeItems = items.filter((item) => item.isActive)

  if (activeItems.length === 0) {
    return <StatusMessage message="This temple has no prasadam to order right now." />
  }

  const matches = activeItems.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))

  if (matches.length === 0) {
    return <StatusMessage message={`No prasadam matches “${search}”.`} />
  }

  function addItem(item: Item) {
    if (cart.lines.length > 0 && cart.temple?.id !== temple.id) setPendingItem(item)
    else dispatch(itemAdded({ temple, item }))
  }

  return (
    <>
      <ul role="list" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((item) => {
          const quantity = cart.lines.find(({ itemId }) => itemId === item.id)?.quantity ?? 0
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-line border-l-4 border-l-brass bg-surface p-4"
            >
              <div className="min-w-0">
                <p className="break-words font-medium">{item.name}</p>
                <p className="font-semibold text-primary">{formatRupees(item.price)}</p>
                {quantity > 0 && (
                  <p className="text-sm text-muted">
                    {quantity} in cart{quantity === MAX_QUANTITY && ' (maximum)'}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label={`Add ${item.name}`}
                disabled={isPlacing}
                aria-disabled={quantity === MAX_QUANTITY}
                onClick={() => addItem(item)}
                className="min-h-11 cursor-pointer rounded-md bg-primary px-5 font-medium text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
              >
                Add
              </button>
            </li>
          )
        })}
      </ul>
      <ConfirmDialog
        open={pendingItem !== null}
        title="Start a new cart?"
        description={`Your cart has prasadam from ${cart.temple?.name}. An order is collected at one temple, so starting a new cart removes those items.`}
        confirmLabel="Start new cart"
        cancelLabel="Keep my cart"
        onConfirm={() => {
          if (pendingItem) dispatch(itemAdded({ temple, item: pendingItem }))
          setPendingItem(null)
        }}
        onClose={() => setPendingItem(null)}
      />
    </>
  )
}
