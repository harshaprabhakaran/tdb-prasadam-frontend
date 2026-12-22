import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, format, subDays } from 'date-fns'
import * as mockApi from '../api/mockApi'
import { renderApp } from '../testUtils'

const toDateValue = (date: Date) => format(date, 'yyyy-MM-dd')

async function openCart(user: ReturnType<typeof userEvent.setup>) {
  const app = await renderApp()
  await user.click(await screen.findByRole('button', { name: 'Add Aravana' }))
  await user.click(screen.getByRole('button', { name: 'Add Aravana' }))
  await user.click(screen.getByRole('button', { name: 'Add Appam' }))
  await user.click(screen.getByRole('link', { name: 'Cart (3)' }))
  await screen.findByRole('option', { name: 'Pampa Counter' })
  return app
}

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), 'Test Devotee')
  await user.type(screen.getByLabelText('Phone number'), '+91 90000 12345')
  await user.selectOptions(screen.getByLabelText('Collection counter'), 'Pampa Counter')
  await user.type(screen.getByLabelText('Collection date'), toDateValue(new Date()))
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('cart', () => {
  test('2 Aravana and 1 Appam come to ₹250', async () => {
    await openCart(userEvent.setup())
    expect(screen.getByText('Aravana').closest('li')).toHaveTextContent('₹200')
    expect(screen.getByText('Appam').closest('li')).toHaveTextContent('₹50')
    expect(screen.getByText('Total').closest('p')).toHaveTextContent('Total₹250')
  })

  test('changes quantities and removes items', async () => {
    const user = userEvent.setup()
    await openCart(user)
    const total = screen.getByText('Total').closest('p')

    await user.click(screen.getByRole('button', { name: 'One more Appam' }))
    expect(total).toHaveTextContent('₹300')
    await user.click(screen.getByRole('button', { name: 'One less Aravana' }))
    expect(total).toHaveTextContent('₹200')
    expect(screen.getByRole('button', { name: 'One less Aravana' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Remove Aravana' }))
    expect(total).toHaveTextContent('₹100')
    await user.click(screen.getByRole('button', { name: 'Remove Appam' }))
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
  })

  test('is still there with a new store', async () => {
    const { closeApp } = await openCart(userEvent.setup())
    await closeApp()

    await renderApp('/cart')
    expect(screen.getByText('Total').closest('p')).toHaveTextContent('₹250')
    expect(screen.getByRole('link', { name: 'Cart (3)' })).toBeInTheDocument()
  })

  test.each([
    ['unreadable', '{'],
    [
      'invalid',
      JSON.stringify({
        temple: JSON.stringify({ id: 'sabarimala', name: 'Sabarimala Temple' }),
        lines: JSON.stringify([{ itemId: 'sab-aravana' }]),
      }),
    ],
  ])('starts empty when the saved cart is %s', async (_, saved) => {
    localStorage.setItem('persist:prasadam-cart', saved)
    await renderApp('/cart')
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  })
})

describe('order form', () => {
  test('shows a message next to each empty field', async () => {
    const user = userEvent.setup()
    await openCart(user)
    await user.click(screen.getByRole('button', { name: 'Check details' }))

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Enter your name.')
    expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(/10-digit mobile number/)
    expect(screen.getByLabelText('Collection counter')).toHaveAccessibleDescription(
      'Choose a collection counter.',
    )
    expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription(
      'Choose a collection date.',
    )
  })

  test.each([
    ['Name', '   ', 'Enter your name.'],
    ['Phone number', '12345 67890', 'Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.'],
    ['Phone number', '900001234', 'Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.'],
    [
      'Collection date',
      toDateValue(subDays(new Date(), 1)),
      'The collection date cannot be in the past.',
    ],
    ['Collection date', toDateValue(addDays(new Date(), 31)), 'Choose a date within the next 30 days.'],
  ])('%s rejects "%s"', async (label, value, message) => {
    const user = userEvent.setup()
    await openCart(user)
    await fillForm(user)
    await user.clear(screen.getByLabelText(label))
    await user.type(screen.getByLabelText(label), value)
    await user.click(screen.getByRole('button', { name: 'Check details' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText(label)).toBeInvalid()
    expect(screen.queryByText(/details are complete/)).not.toBeInTheDocument()
  })

  test('accepts valid details and says that no order was placed', async () => {
    const user = userEvent.setup()
    const createOrder = vi.spyOn(mockApi, 'createOrder')
    await openCart(user)
    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Check details' }))

    expect(await screen.findByText(/No order has been placed/)).toBeInTheDocument()
    expect(createOrder).not.toHaveBeenCalled()
  })

  test('recovers with Try again when the counters fail', async () => {
    const user = userEvent.setup()
    vi.spyOn(mockApi, 'getCounters').mockRejectedValueOnce(new Error('Network down'))
    await renderApp()
    await user.click(await screen.findByRole('button', { name: 'Add Aravana' }))
    await user.click(screen.getByRole('link', { name: 'Cart (1)' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('We could not load the counters.')
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('option', { name: 'Pampa Counter' })).toBeInTheDocument()
  })
})
