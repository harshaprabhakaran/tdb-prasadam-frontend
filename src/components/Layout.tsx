import { Link, Outlet } from 'react-router-dom'
import { selectCartCount } from '../store/cartSlice'
import { useAppSelector } from '../store/store'

export default function Layout() {
  const cartCount = useAppSelector(selectCartCount)

  return (
    <>
      <header className="border-b-4 border-brass bg-primary text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="inline-flex min-h-11 items-center text-lg font-semibold">
            Prasadam Pre-order
          </Link>
          <nav className="flex gap-4">
            <Link to="/orders" className="inline-flex min-h-11 items-center font-medium">
              Orders
            </Link>
            <Link to="/cart" className="inline-flex min-h-11 items-center font-medium">
              Cart ({cartCount})
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </>
  )
}
