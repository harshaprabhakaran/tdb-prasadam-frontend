import { useEffect, useRef, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { selectCartCount } from '../store/cartSlice'
import { useAppSelector } from '../store/store'
import { focusHeading } from '../utils/focusHeading'

export default function Layout() {
  const cartCount = useAppSelector(selectCartCount)
  const { pathname } = useLocation()
  const lastPathname = useRef(pathname)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    focusHeading()
  }, [pathname])

  function skipToContent(event: MouseEvent) {
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <>
      <a
        href="#main"
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:font-medium focus:text-primary"
      >
        Skip to content
      </a>
      <header className="border-b-4 border-brass bg-primary text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="inline-flex min-h-11 items-center text-lg font-semibold">
            Prasadam Pre-order
          </Link>
          <nav aria-label="Main" className="flex gap-4">
            <Link to="/orders" className="inline-flex min-h-11 items-center font-medium">
              Orders
            </Link>
            <Link
              to="/cart"
              aria-live="polite"
              aria-atomic="true"
              className="inline-flex min-h-11 items-center font-medium"
            >
              Cart ({cartCount})
            </Link>
          </nav>
        </div>
      </header>
      <main ref={mainRef} id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </>
  )
}
