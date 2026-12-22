import { Link } from 'react-router-dom'
import CartLines from '../components/CartLines'
import StatusMessage from '../components/StatusMessage'
import { selectCart } from '../store/cartSlice'
import { useAppSelector } from '../store/store'

export default function CartPage() {
  const { temple, lines } = useAppSelector(selectCart)
  const hasItems = temple !== null && lines.length > 0

  return (
    <>
      <h1 className="text-2xl font-semibold text-primary">Your cart</h1>
      {hasItems && <p className="mt-1 text-muted">Collect at {temple.name}</p>}
      <Link
        to={temple ? `/?temple=${temple.id}` : '/'}
        className="mb-3 inline-flex min-h-11 items-center font-medium text-primary underline"
      >
        {hasItems ? 'Add more items' : 'Choose prasadam'}
      </Link>

      {hasItems ? (
        <CartLines />
      ) : (
        <StatusMessage message="Your cart is empty." />
      )}
    </>
  )
}
