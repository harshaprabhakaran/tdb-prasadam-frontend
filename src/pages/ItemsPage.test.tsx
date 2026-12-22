import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as mockApi from '../api/mockApi'
import { renderApp } from '../testUtils'

afterEach(() => {
  vi.restoreAllMocks()
})

test('loads the first temple and shows its active items with prices', async () => {
  mockApi.setMockNetwork({ minDelay: 300, maxDelay: 300 })
  await renderApp()
  expect(screen.getByRole('status')).toHaveTextContent('Loading temples')

  const aravana = await screen.findByText('Aravana')
  expect(aravana.closest('li')).toHaveTextContent('₹100')
  expect(screen.getByRole('combobox', { name: 'Temple' })).toHaveValue('sabarimala')
  expect(screen.queryByText('Aval Nivedyam')).not.toBeInTheDocument()
})

test('typing "ara" shows Aravana and hides items that do not match', async () => {
  const user = userEvent.setup()
  await renderApp()
  await screen.findByText('Appam')

  const search = screen.getByRole('searchbox', { name: 'Search items' })
  await user.type(search, 'ara')
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByText('Aravana')).toBeInTheDocument()

  await user.clear(search)
  expect(screen.getByText('Appam')).toBeInTheDocument()
})

test('ignores case and outer spaces in the search', async () => {
  await renderApp('/?search=%20ARA%20')
  expect(await screen.findByText('Aravana')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})

test('says when nothing matches, also for an inactive item', async () => {
  await renderApp('/?search=aval')
  expect(await screen.findByText('No prasadam matches “aval”.')).toBeInTheDocument()
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
})

test.each([
  ['getTemples', 'We could not load the temples.'],
  ['getItems', 'We could not load the prasadam items.'],
] as const)('recovers with Try again when %s fails', async (name, message) => {
  const user = userEvent.setup()
  vi.spyOn(mockApi, name).mockRejectedValueOnce(new Error('Network down'))
  await renderApp()

  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Aravana')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('changing temple removes the old items before the new ones arrive', async () => {
  const user = userEvent.setup()
  await renderApp()
  await screen.findByText('Aravana')

  mockApi.setMockNetwork({ minDelay: 300, maxDelay: 300 })
  await user.selectOptions(screen.getByRole('combobox', { name: 'Temple' }), 'Ettumanoor Mahadeva Temple')
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Loading prasadam items'))
  expect(screen.queryByText('Aravana')).not.toBeInTheDocument()

  expect(await screen.findByText('Ney Payasam')).toBeInTheDocument()
})

test('opens the temple in the address and falls back to the first for an unknown one', async () => {
  const { closeApp } = await renderApp('/?temple=ettumanoor')
  expect(await screen.findByText('Ney Payasam')).toBeInTheDocument()
  await closeApp()

  await renderApp('/?temple=missing')
  expect(await screen.findByText('Aravana')).toBeInTheDocument()
})

describe('adding to the cart', () => {
  async function addThenChangeTemple() {
    const user = userEvent.setup()
    await renderApp()
    await user.click(await screen.findByRole('button', { name: 'Add Aravana' }))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Temple' }), 'Ettumanoor Mahadeva Temple')
    await user.click(await screen.findByRole('button', { name: 'Add Ada' }))
    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription(/Sabarimala Temple/)
    return user
  }

  test('stops at 20 of one item', async () => {
    const user = userEvent.setup()
    await renderApp()
    const add = await screen.findByRole('button', { name: 'Add Aravana' })
    for (let count = 0; count < 21; count += 1) await user.click(add)
    expect(screen.getByText('20 in cart (maximum)')).toBeInTheDocument()
    expect(add).toHaveAttribute('aria-disabled', 'true')
  })

  test('keeps the cart when a new one is declined', async () => {
    const user = await addThenChangeTemple()
    await user.click(screen.getByRole('button', { name: 'Keep my cart' }))
    expect(screen.getByRole('button', { name: 'Add Ada' })).toHaveFocus()
    await user.click(screen.getByRole('link', { name: 'Cart (1)' }))
    expect(screen.getByText('Aravana')).toBeInTheDocument()
  })

  test('replaces the cart when a new one is confirmed', async () => {
    const user = await addThenChangeTemple()
    await user.click(screen.getByRole('button', { name: 'Start new cart' }))
    await user.click(screen.getByRole('link', { name: 'Cart (1)' }))
    expect(screen.getByText('Collect at Ettumanoor Mahadeva Temple')).toBeInTheDocument()
    expect(screen.getByText('Ada')).toBeInTheDocument()
    expect(screen.queryByText('Aravana')).not.toBeInTheDocument()
  })
})
