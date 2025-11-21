import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/hooks/use-auth'
import * as api from '@/lib/api'

// Mock the API module
vi.mock('@/lib/api', () => ({
  loginRequest: vi.fn(),
  API_BASE_URL: 'http://localhost:8090',
  AUTH_BASE_URL: 'http://localhost:8089',
}))

const mockLoginRequest = vi.mocked(api.loginRequest)

describe('useAuth hook', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.getItem = vi.fn().mockReturnValue(null)
    window.localStorage.setItem = vi.fn()
    window.localStorage.removeItem = vi.fn()
  })

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  )

  describe('initial state', () => {
    it('should start with null token and not authenticated', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.token).toBeNull()
      expect(result.current.loginName).toBeNull()
      expect(result.current.expiresAt).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('should load token from localStorage on mount', async () => {
      const storedData = {
        token: 'stored-token',
        login: 'stored@test.com',
        expiresAt: '2024-12-31T23:59:59Z',
      }

      window.localStorage.getItem = vi.fn().mockReturnValue(JSON.stringify(storedData))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.token).toBe('stored-token')
      expect(result.current.loginName).toBe('stored@test.com')
      expect(result.current.expiresAt).toBe('2024-12-31T23:59:59Z')
      expect(result.current.isAuthenticated).toBe(true)
    })

    it('should clear invalid localStorage data', async () => {
      window.localStorage.getItem = vi.fn().mockReturnValue('invalid-json')

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(window.localStorage.removeItem).toHaveBeenCalledWith('store-management-dashboard/auth')
      expect(result.current.token).toBeNull()
    })
  })

  describe('signIn', () => {
    it('should authenticate user and store token', async () => {
      mockLoginRequest.mockResolvedValueOnce({
        token: 'new-token',
        expiraEm: '2024-12-31T23:59:59Z',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      await act(async () => {
        await result.current.signIn({ login: 'user@test.com', senha: 'password' })
      })

      expect(result.current.token).toBe('new-token')
      expect(result.current.loginName).toBe('user@test.com')
      expect(result.current.expiresAt).toBe('2024-12-31T23:59:59Z')
      expect(result.current.isAuthenticated).toBe(true)

      expect(window.localStorage.setItem).toHaveBeenCalledWith(
        'store-management-dashboard/auth',
        JSON.stringify({
          token: 'new-token',
          login: 'user@test.com',
          expiresAt: '2024-12-31T23:59:59Z',
        })
      )
    })

    it('should call loginRequest with correct credentials', async () => {
      mockLoginRequest.mockResolvedValueOnce({
        token: 'token',
        expiraEm: null,
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      const credentials = { login: 'test@example.com', senha: 'mypassword' }

      await act(async () => {
        await result.current.signIn(credentials)
      })

      expect(mockLoginRequest).toHaveBeenCalledWith(credentials)
    })

    it('should throw error when login fails', async () => {
      mockLoginRequest.mockRejectedValueOnce(new Error('Authentication failed'))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      await expect(
        act(async () => {
          await result.current.signIn({ login: 'user@test.com', senha: 'wrong' })
        })
      ).rejects.toThrow('Authentication failed')

      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('should handle null expiraEm', async () => {
      mockLoginRequest.mockResolvedValueOnce({
        token: 'token-no-expiry',
        expiraEm: undefined,
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      await act(async () => {
        await result.current.signIn({ login: 'user@test.com', senha: 'password' })
      })

      expect(result.current.expiresAt).toBeNull()
    })
  })

  describe('signOut', () => {
    it('should clear authentication state', async () => {
      const storedData = {
        token: 'stored-token',
        login: 'user@test.com',
        expiresAt: '2024-12-31T23:59:59Z',
      }

      window.localStorage.getItem = vi.fn().mockReturnValue(JSON.stringify(storedData))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      expect(result.current.isAuthenticated).toBe(true)

      act(() => {
        result.current.signOut()
      })

      expect(result.current.token).toBeNull()
      expect(result.current.loginName).toBeNull()
      expect(result.current.expiresAt).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
      expect(window.localStorage.removeItem).toHaveBeenCalledWith('store-management-dashboard/auth')
    })
  })

  describe('useAuth outside provider', () => {
    it('should throw error when used outside AuthProvider', () => {
      expect(() => {
        renderHook(() => useAuth())
      }).toThrow('useAuth deve ser utilizado dentro do AuthProvider')
    })
  })
})
