import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { createStore } from './store/store'

export function renderApp(path = '/') {
  return render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[path]} useTransitions={false}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
}
