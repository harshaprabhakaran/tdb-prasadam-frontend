import { skipToken } from '@reduxjs/toolkit/query'
import { useSearchParams } from 'react-router-dom'
import { useGetItemsQuery, useGetTemplesQuery } from '../api/prasadamApi'
import ItemList from '../components/ItemList'
import PageHeading from '../components/PageHeading'
import StatusMessage from '../components/StatusMessage'

export default function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const templesQuery = useGetTemplesQuery(undefined)
  const temples = templesQuery.data ?? []
  const temple = temples.find(({ id }) => id === searchParams.get('temple')) ?? temples.at(0)
  const search = searchParams.get('search') ?? ''
  const itemsQuery = useGetItemsQuery(temple?.id ?? skipToken)

  function updateParam(name: string, value: string, replace: boolean) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace },
    )
  }

  function renderItems() {
    if (templesQuery.isError) {
      return <StatusMessage message="We could not load the temples." onRetry={templesQuery.refetch} />
    }
    if (itemsQuery.isError) {
      return <StatusMessage message="We could not load the prasadam items." onRetry={itemsQuery.refetch} />
    }
    if (!temple) return <StatusMessage message="Loading temples…" />
    if (!itemsQuery.currentData) return <StatusMessage message="Loading prasadam items…" />
    return <ItemList temple={temple} items={itemsQuery.currentData} search={search.trim()} />
  }

  return (
    <>
      <PageHeading title="Prasadam items" />
      <p className="mt-1 text-muted">Choose a temple to see its prasadam and prices.</p>

      <div className="my-6 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 font-medium">
          Temple
          <select
            name="temple"
            value={temple?.id ?? ''}
            disabled={temples.length === 0}
            onChange={(event) => updateParam('temple', event.target.value, false)}
            className="min-h-11 w-full rounded-md border border-muted bg-surface px-3 font-normal disabled:opacity-60"
          >
            {temples.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 font-medium">
          Search items
          <input
            type="search"
            name="search"
            value={search}
            onChange={(event) => updateParam('search', event.target.value, true)}
            className="min-h-11 w-full rounded-md border border-muted bg-surface px-3 font-normal"
          />
        </label>
      </div>

      {renderItems()}
    </>
  )
}
