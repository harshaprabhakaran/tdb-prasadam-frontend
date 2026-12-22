import { screen } from '@testing-library/react'
import { renderApp } from './testUtils'

test('an unknown address opens the items page', async () => {
  await renderApp('/unknown')
  expect(screen.getByRole('link', { name: 'Prasadam Pre-order' })).toHaveAttribute('href', '/')
  expect(await screen.findByRole('heading', { name: 'Prasadam items' })).toBeInTheDocument()
})
