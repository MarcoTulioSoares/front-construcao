import '@testing-library/jest-dom'
import { vi } from 'vitest'

// jsdom não expõe SharedArrayBuffer; alguns packages (ex: whatwg-url) esperam existir.
if (typeof globalThis.SharedArrayBuffer === 'undefined') {
  ;(globalThis as any).SharedArrayBuffer = ArrayBuffer
}

// Mock window.localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: '',
    assign: vi.fn(),
    replace: vi.fn(),
  },
  writable: true,
})

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks()
  localStorageMock.getItem.mockReturnValue(null)
})
