import { Link } from 'react-router-dom'
import CartLines from '../components/CartLines'
import OrderForm from '../components/OrderForm'
import PageHeading from '../components/PageHeading'
import StatusMessage from '../components/StatusMessage'
import { selectCart } from '../store/cartSlice'
import { useAppSelector } from '../store/store'

export default function CartPage() {
  const { temple, lines } = useAppSelector(selectCart)
  const hasItems = temple !== null && lines.length > 0

  return (
    <>
      <PageHeading title="Your cart" />
      {hasItems && <p className="mt-1 text-muted">Collect at {temple.name}</p>}
      <Link
        to={temple ? `/?temple=${temple.id}` : '/'}
        className="mb-3 inline-flex min-h-11 items-center font-medium text-primary underline"
      >
        {hasItems ? 'Add more items' : 'Choose prasadam'}
      </Link>

      {hasItems ? (
        <div className="grid items-start gap-8 md:grid-cols-2">
          <CartLines />
          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className="mb-4 text-xl font-semibold text-primary">
              Collection details
            </h2>
            <OrderForm templeId={temple.id} />
          </section>
        </div>
      ) : (
        <StatusMessage message="Your cart is empty." />
      )}
    </>
  )
}
