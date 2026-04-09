import '@testing-library/jest-dom'

// Mock fetch with proper types
const mockFetch = vi.fn()
global.fetch = mockFetch as unknown as typeof fetch

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
})
