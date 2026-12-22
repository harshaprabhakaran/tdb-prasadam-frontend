import { screen } from '@testing-library/react'
import { renderApp } from '../testUtils'

test('a direct visit explains that there is no order to show', async () => {
  await renderApp('/confirmation')
  expect(screen.getByText(/There is no order to show here/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Choose prasadam' })).toHaveAttribute('href', '/')
})
