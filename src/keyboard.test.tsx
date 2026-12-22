import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { format } from 'date-fns'
import * as mockApi from './api/mockApi'
import { renderApp } from './testUtils'

const user = userEvent.setup()

async function tabTo(element: HTMLElement) {
  for (let step = 0; step < 40 && document.activeElement !== element; step += 1) await user.tab()
  expect(element).toHaveFocus()
}

async function press(role: 'button' | 'link', name: string) {
  await tabTo(await screen.findByRole(role, { name }))
  await user.keyboard('{Enter}')
}

async function choose(label: string, option: string) {
  const select = screen.getByLabelText(label)
  await tabTo(select)
  const { value } = await screen.findByRole<HTMLOptionElement>('option', { name: option })
  fireEvent.change(select, { target: { value } })
}

test('the whole order can be placed without a mouse', async () => {
  await renderApp()
  await user.tab()
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()

  await screen.findByRole('button', { name: 'Add Aravana' })
  await choose('Temple', 'Ettumanoor Mahadeva Temple')
  await tabTo(screen.getByLabelText('Search items'))
  await user.keyboard('ada')
  await press('button', 'Add Ada')
  await press('button', 'Add Ada')
  await press('link', 'Cart (2)')
  expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()
  expect(document.title).toBe('Your cart | Prasadam Pre-order')

  await press('button', 'Place order')
  expect(await screen.findByRole('alert')).toHaveTextContent('Some details need to be corrected.')
  expect(screen.getByLabelText('Name')).toHaveFocus()
  expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Enter your name.')

  await user.keyboard('Test Devotee')
  await tabTo(screen.getByLabelText('Phone number'))
  await user.keyboard('9000012345')
  await choose('Collection counter', 'East Gate Counter')
  await tabTo(screen.getByLabelText('Collection date'))
  await user.keyboard(format(new Date(), 'yyyy-MM-dd'))

  mockApi.setMockNetwork({ failureRate: 1 })
  await press('button', 'Place order')
  expect(await screen.findByRole('alert')).toHaveTextContent('We could not place your order.')
  const placeOrder = await screen.findByRole('button', { name: 'Place order' })
  expect(placeOrder).toHaveFocus()

  mockApi.setMockNetwork({ failureRate: 0 })
  await user.keyboard('{Enter}')
  expect(await screen.findByRole('heading', { name: 'Order confirmation' })).toHaveFocus()
  expect(screen.getByText('East Gate Counter')).toBeInTheDocument()
  expect(screen.getByText('Total').closest('p')).toHaveTextContent('₹90')
})

test('focus stays in the page after Try again, Remove and a quantity limit', async () => {
  vi.spyOn(mockApi, 'getTemples').mockRejectedValueOnce(new Error('Network down'))
  await renderApp()
  await press('button', 'Try again')
  expect(screen.getByRole('heading', { name: 'Prasadam items' })).toHaveFocus()

  await press('button', 'Add Aravana')
  await press('link', 'Cart (1)')
  await press('button', 'One less Aravana')
  expect(screen.getByRole('button', { name: 'One less Aravana' })).toHaveFocus()
  await press('button', 'Remove Aravana')
  expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()
})

test('focus moves to the heading when a cancelled order leaves the list', async () => {
  await renderApp('/orders?status=Placed')
  await screen.findByRole('table')
  expect(document.body).toHaveFocus()
  const button = screen.getAllByRole('button', { name: /^Cancel order PRD/ })[0]
  await tabTo(button)
  await user.keyboard('{Enter}')
  await press('button', 'Cancel order')
  await screen.findByText(/is cancelled/)
  await vi.waitFor(() => expect(button).not.toBeInTheDocument())
  await vi.waitFor(() => expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus())
})
