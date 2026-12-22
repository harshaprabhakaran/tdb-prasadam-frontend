import { usePlaceOrder } from '../api/prasadamApi'
import {
  itemRemoved,
  MAX_QUANTITY,
  quantityChanged,
  selectCart,
  selectCartTotal,
} from '../store/cartSlice'
import { useAppDispatch, useAppSelector } from '../store/store'
import { focusHeading } from '../utils/focusHeading'
import { formatRupees } from '../utils/format'

const stepButton =
  'size-11 cursor-pointer rounded-md border border-muted text-lg disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40'

export default function CartLines() {
  const dispatch = useAppDispatch()
  const { lines } = useAppSelector(selectCart)
  const { isPlacing } = usePlaceOrder()
  const total = useAppSelector(selectCartTotal)

  return (
    <div className="rounded-lg border border-line bg-surface px-4">
      <ul role="list" className="divide-y divide-line">
        {lines.map(({ itemId, name, price, quantity }) => (
          <li key={itemId} className="grid gap-3 py-4">
            <div className="flex justify-between gap-4">
              <div className="min-w-0">
                <p className="break-words font-medium">{name}</p>
                <p className="text-sm text-muted">{formatRupees(price)} each</p>
              </div>
              <p className="font-semibold">{formatRupees(price * quantity)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`One less ${name}`}
                disabled={isPlacing}
                aria-disabled={quantity === 1}
                onClick={() => dispatch(quantityChanged({ itemId, quantity: quantity - 1 }))}
                className={stepButton}
              >
                −
              </button>
              <span aria-live="polite" className="w-8 text-center">{quantity}</span>
              <button
                type="button"
                aria-label={`One more ${name}`}
                disabled={isPlacing}
                aria-disabled={quantity === MAX_QUANTITY}
                onClick={() => dispatch(quantityChanged({ itemId, quantity: quantity + 1 }))}
                className={stepButton}
              >
                +
              </button>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                disabled={isPlacing}
                onClick={() => {
                  focusHeading()
                  dispatch(itemRemoved(itemId))
                }}
                className="ml-auto min-h-11 cursor-pointer px-2 font-medium text-danger underline disabled:cursor-not-allowed disabled:opacity-40"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t border-line py-4 text-lg font-semibold">
        <span>Total</span>
        <span>{formatRupees(total)}</span>
      </p>
    </div>
  )
}
