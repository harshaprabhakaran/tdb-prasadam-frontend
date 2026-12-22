import '@testing-library/jest-dom/vitest'
import { setMockNetwork } from './api/mockApi'

beforeEach(() => {
  localStorage.clear()
  setMockNetwork({ failureRate: 0, minDelay: 0, maxDelay: 0 })
})
