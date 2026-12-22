import { screen, waitFor, within } from '@testing-library/react'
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
    expect(screen.getByRole('button', { name: 'One less Aravana' })).toHaveAttribute('aria-disabled', 'true')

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
    await user.click(screen.getByRole('button', { name: 'Place order' }))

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
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText(label)).toBeInvalid()
    expect(screen.getByRole('heading', { name: 'Your cart' })).toBeInTheDocument()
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

describe('placing the order', () => {
  const countOrders = async () => (await mockApi.getOrders({ page: 1, pageSize: 1 })).total

  async function openFilledCart() {
    const user = userEvent.setup()
    await openCart(user)
    await fillForm(user)
    return { user, before: await countOrders() }
  }

  function holdCreateOrder() {
    const { createOrder } = mockApi
    let release = () => {}
    const held = new Promise((resolve) => {
      release = () => resolve(null)
    })
    vi.spyOn(mockApi, 'createOrder').mockImplementation(async (request) => {
      await held
      return createOrder(request)
    })
    return release
  }

  test('a new order appears in an orders list that was already open', async () => {
    const { user } = await openFilledCart()
    await user.click(screen.getByRole('link', { name: 'Orders' }))
    await screen.findByRole('table')
    await user.click(screen.getByRole('link', { name: 'Cart (3)' }))
    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    const orderNumber = (await screen.findByText(/^PRD-/)).textContent

    await user.click(screen.getByRole('link', { name: 'Orders' }))
    expect(await screen.findByText(orderNumber)).toBeInTheDocument()
  })

  test('a double click creates one order, shows it and empties the cart', async () => {
    const { user, before } = await openFilledCart()
    const release = holdCreateOrder()

    await user.dblClick(screen.getByRole('button', { name: 'Place order' }))
    expect(screen.getByRole('button', { name: 'Placing order…' })).toHaveAttribute('aria-disabled', 'true')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remove Aravana' })).toBeDisabled())
    await user.type(screen.getByLabelText('Name'), '{Enter}{Enter}')

    release()
    expect(await screen.findByRole('heading', { name: 'Order confirmation' })).toBeInTheDocument()
    expect(mockApi.createOrder).toHaveBeenCalledOnce()
    expect(await countOrders()).toBe(before + 1)

    const { orders } = await mockApi.getOrders({ page: 1, pageSize: 1 })
    expect(orders).toMatchObject([{ devoteeName: 'Test Devotee', phone: '9000012345', total: 250 }])
    expect(screen.getByText(orders[0].id)).toBeInTheDocument()
    expect(screen.getByText('Pampa Counter')).toBeInTheDocument()
    expect(screen.getByText('Total').closest('p')).toHaveTextContent('₹250')

    await user.click(screen.getByRole('link', { name: 'Cart (0)' }))
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  })

  test('the skip link moves to the content and keeps the confirmation', async () => {
    const { user } = await openFilledCart()
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    const orderNumber = await screen.findByText(/^PRD-/)

    screen.getByRole('link', { name: 'Skip to content' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
    expect(window.location.hash).toBe('')
    expect(orderNumber).toBeInTheDocument()
  })

  test('a failure keeps the cart and form, and a retry works', async () => {
    const { user, before } = await openFilledCart()
    mockApi.setMockNetwork({ failureRate: 1 })
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The temple server did not respond.')
    expect(screen.getByText('Total').closest('p')).toHaveTextContent('₹250')
    expect(screen.getByLabelText('Name')).toHaveValue('Test Devotee')
    expect(screen.getByLabelText('Phone number')).toHaveValue('+91 90000 12345')
    expect(screen.getByLabelText('Collection counter')).toHaveValue('sab-pampa')
    expect(screen.getByLabelText('Collection date')).toHaveValue(toDateValue(new Date()))

    mockApi.setMockNetwork({ failureRate: 0 })
    await user.click(await screen.findByRole('button', { name: 'Place order' }))
    expect(await screen.findByRole('heading', { name: 'Order confirmation' })).toBeInTheDocument()
    expect(await countOrders()).toBe(before + 1)
  })

  test('a failure is still shown after leaving and returning', async () => {
    const { user } = await openFilledCart()
    const release = holdCreateOrder()
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remove Aravana' })).toBeDisabled())

    await user.click(screen.getByRole('link', { name: 'Add more items' }))
    expect(await screen.findByRole('button', { name: 'Add Aravana' })).toBeDisabled()
    await user.click(screen.getByRole('link', { name: 'Cart (3)' }))
    expect(screen.getByRole('button', { name: 'Placing order…' })).toHaveAttribute('aria-disabled', 'true')

    mockApi.setMockNetwork({ failureRate: 1 })
    release()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not place your order. The temple server did not respond. Your cart is still here.',
    )
    expect(screen.getByRole('button', { name: 'Place order' })).toBeEnabled()
  })

  test('a retry repeats the request id until the order changes', async () => {
    const { user } = await openFilledCart()
    const createOrder = vi
      .spyOn(mockApi, 'createOrder')
      .mockRejectedValue(new Error('An item in this order is not available.'))
    const placeAttempt = async (attempt: number) => {
      await user.click(screen.getByRole('button', { name: 'Place order' }))
      await waitFor(() => expect(createOrder).toHaveBeenCalledTimes(attempt))
      await screen.findByRole('button', { name: 'Place order' })
      expect(screen.getByRole('alert')).toHaveTextContent('An item in this order is not available.')
    }

    await placeAttempt(1)
    await placeAttempt(2)
    await user.click(screen.getByRole('button', { name: 'One more Appam' }))
    await placeAttempt(3)

    const [first, second, third] = createOrder.mock.calls.map(([request]) => request.requestId)
    expect(second).toBe(first)
    expect(third).not.toBe(first)
  })
})
