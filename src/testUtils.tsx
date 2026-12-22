import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { PersistGate } from 'redux-persist/integration/react'
import App from './App'
import { createStore } from './store/store'

export async function renderApp(path = '/') {
  const { store, persistor } = createStore()
  onTestFinished(() => persistor.flush())
  const { unmount } = render(
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <MemoryRouter initialEntries={[path]} useTransitions={false}>
          <App />
        </MemoryRouter>
      </PersistGate>
    </Provider>,
  )
  await screen.findByRole('main')
  return {
    async closeApp() {
      await persistor.flush()
      unmount()
    },
  }
}
