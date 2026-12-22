import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { format } from 'date-fns'
import * as mockApi from '../api/mockApi'
import type { OrdersQuery } from '../api/types'
import { renderApp } from '../testUtils'

const findOrders = (query: Partial<OrdersQuery> = {}) =>
  mockApi.getOrders({ page: 1, pageSize: 1000, ...query })

const shownIds = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getByText(/^PRD-/).textContent)

const createOrder = (phone: string) =>
  mockApi.createOrder({
    requestId: crypto.randomUUID(),
    templeId: 'sabarimala',
    counterId: 'sab-pampa',
    collectionDate: format(new Date(), 'yyyy-MM-dd'),
    devoteeName: 'Test Devotee',
    phone,
    lines: [{ itemId: 'sab-aravana', quantity: 2 }],
  })

async function expectOrders(query: Partial<OrdersQuery>) {
  const { orders } = await findOrders({ pageSize: 10, ...query })
  await waitFor(() => expect(shownIds()).toEqual(orders.map(({ id }) => id)))
}

afterEach(() => {
  vi.restoreAllMocks()
})

test('lists the details of each order', async () => {
  const { id } = await createOrder('9000011111')
  await renderApp('/orders')
  const row = (await screen.findByText(id)).closest('tr')
  for (const text of ['Test Devotee', '9000011111', '2 × Aravana', '₹200', 'Placed']) {
    expect(row).toHaveTextContent(text)
  }
})

test('filtering by status shows only matching orders from page 1', async () => {
  const user = userEvent.setup()
  await renderApp('/orders?page=2')
  await screen.findByText(/^Page 2 of/)

  await user.selectOptions(screen.getByLabelText('Status'), 'Collected')
  await screen.findByText(/^Page 1 of/)
  await expectOrders({ status: 'Collected' })
})

test('opens the filters and page from the address', async () => {
  const today = format(new Date(), 'yyyy-MM-dd')
  const { closeApp } = await renderApp('/orders?status=Placed&page=2')
  expect(screen.getByLabelText('Status')).toHaveValue('Placed')
  expect(await screen.findByText(/^Page 2 of/)).toBeInTheDocument()
  await expectOrders({ status: 'Placed', page: 2 })
  await closeApp()

  await createOrder('9000022222')
  await renderApp(`/orders?date=${today}&phone=22222`)
  expect(screen.getByLabelText('Collection date')).toHaveValue(today)
  expect(screen.getByLabelText('Phone number')).toHaveValue('22222')
  await expectOrders({ date: today, phone: '22222' })
})

test('ignores filters in the address that make no sense', async () => {
  await renderApp('/orders?status=Lost&date=2026-99-99&page=-3&phone=abc')
  await screen.findByText(/^Page 1 of/)
  await expectOrders({})
})

test('a page past the end moves to the last page', async () => {
  const { total } = await findOrders()
  const lastPage = Math.ceil(total / 10)
  await renderApp('/orders?page=999')
  expect(await screen.findByText(`Page ${lastPage} of ${lastPage} (${total} orders)`)).toBeInTheDocument()
  await expectOrders({ page: lastPage })
})

test('keeps the rows and says it is loading while the next page loads', async () => {
  const user = userEvent.setup()
  await renderApp('/orders')
  await screen.findByRole('table')
  const firstPage = shownIds()
  const nextPage = await findOrders({ page: 2, pageSize: 10 })
  let release = () => {}
  vi.spyOn(mockApi, 'getOrders').mockReturnValue(
    new Promise((resolve) => {
      release = () => resolve(nextPage)
    }),
  )

  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(await screen.findByText('Updating orders…')).toBeInTheDocument()
  expect(shownIds()).toEqual(firstPage)

  release()
  await waitFor(() => expect(shownIds()).toEqual(nextPage.orders.map(({ id }) => id)))
  expect(screen.queryByText('Updating orders…')).not.toBeInTheDocument()
})

test('searches by part of a phone number written with spaces and +91', async () => {
  const user = userEvent.setup()
  await createOrder('9000033333')
  await renderApp('/orders?page=2')
  await user.type(await screen.findByLabelText('Phone number'), '+91 90000 33')
  await expectOrders({ phone: '9000033' })
  expect(screen.getByText(/^Page 1 of/)).toBeInTheDocument()
})

test('clearing the filters also drops a phone number that was just typed', async () => {
  const user = userEvent.setup()
  await renderApp('/orders')
  await screen.findByRole('table')
  const getOrders = vi.spyOn(mockApi, 'getOrders')

  await user.type(screen.getByLabelText('Phone number'), '99')
  await user.selectOptions(screen.getByLabelText('Status'), 'Cancelled')
  await user.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getByLabelText('Phone number')).toHaveValue('')
  await expectOrders({})
  expect(getOrders.mock.calls.every(([query]) => !query.phone)).toBe(true)
})

test('says when no order matches and recovers from a failed load', async () => {
  const user = userEvent.setup()
  vi.spyOn(mockApi, 'getOrders').mockRejectedValueOnce(new Error('Network down'))
  await renderApp('/orders?date=2020-01-01')
  expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the orders.')
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('No orders match these filters.')).toBeInTheDocument()
})

describe('cancelling', () => {
  test('asks first, survives a failure and shows the order as cancelled', async () => {
    const user = userEvent.setup()
    const { id } = await createOrder('9000044444')
    await renderApp('/orders')
    await user.click(await screen.findByRole('button', { name: `Cancel order ${id}` }))
    await user.click(screen.getByRole('button', { name: 'Keep order' }))
    expect((await findOrders({ phone: '9000044444' })).orders[0].status).toBe('Placed')

    vi.spyOn(mockApi, 'cancelOrder').mockRejectedValueOnce(new Error('Network down'))
    await user.click(screen.getByRole('button', { name: `Cancel order ${id}` }))
    const dialog = within(screen.getByRole('alertdialog'))
    await user.click(dialog.getByRole('button', { name: 'Cancel order' }))
    expect(await dialog.findByRole('alert')).toHaveTextContent('Network down')

    await user.click(await dialog.findByRole('button', { name: 'Cancel order' }))
    expect(await screen.findByText(`Order ${id} is cancelled.`)).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText(id).closest('tr')).toHaveTextContent('Cancelled'))
    expect(screen.queryByRole('button', { name: `Cancel order ${id}` })).not.toBeInTheDocument()
  })

  test('the last order on the last page moves to the page before', async () => {
    const user = userEvent.setup()
    const phone = '9000055555'
    for (let count = 0; count < 11; count += 1) await createOrder(phone)
    await renderApp(`/orders?status=Placed&phone=${phone}&page=2`)
    await screen.findByText('Page 2 of 2 (11 orders)')

    await user.click(screen.getByRole('button', { name: /^Cancel order PRD/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel order' }))
    expect(await screen.findByText('Page 1 of 1 (10 orders)')).toBeInTheDocument()
    await expectOrders({ status: 'Placed', phone })
  })
})
