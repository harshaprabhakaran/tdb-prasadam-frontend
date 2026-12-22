import { Link, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <>
      <header className="border-b-4 border-brass bg-primary text-white">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <Link to="/" className="inline-flex min-h-11 items-center text-lg font-semibold">
            Prasadam Pre-order
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </>
  )
}
