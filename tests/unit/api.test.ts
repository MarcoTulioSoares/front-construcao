import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginRequest, registerUserRequest, API_BASE_URL, AUTH_BASE_URL } from '@/lib/api'

// Mock global fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  describe('Environment variables', () => {
    it('should have default API_BASE_URL', () => {
      expect(API_BASE_URL).toBeDefined()
      expect(typeof API_BASE_URL).toBe('string')
    })

    it('should have default AUTH_BASE_URL', () => {
      expect(AUTH_BASE_URL).toBeDefined()
      expect(typeof AUTH_BASE_URL).toBe('string')
    })
  })

  describe('loginRequest', () => {
    it('should send POST request with correct credentials', async () => {
      const mockResponse = {
        token: 'jwt-token-123',
        expiraEm: '2024-12-31T23:59:59Z',
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: () => Promise.resolve(JSON.stringify(mockResponse)),
      })

      const credentials = { login: 'user@test.com', senha: 'password123' }
      const result = await loginRequest(credentials)

      expect(mockFetch).toHaveBeenCalledWith(
        `${AUTH_BASE_URL}/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(credentials),
        }
      )

      expect(result).toEqual(mockResponse)
    })

    it('should throw error with message on authentication failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ message: 'Credenciais inválidas' }),
      })

      const credentials = { login: 'wrong@test.com', senha: 'wrongpass' }

      await expect(loginRequest(credentials)).rejects.toThrow('Credenciais inválidas')
    })

    it('should throw default error message when response has no message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON')),
        text: () => Promise.resolve(''),
      })

      const credentials = { login: 'user@test.com', senha: 'password' }

      await expect(loginRequest(credentials)).rejects.toThrow('Não foi possível autenticar')
    })

    it('should throw error from text response when JSON parsing fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON')),
        text: () => Promise.resolve('Internal Server Error'),
      })

      const credentials = { login: 'user@test.com', senha: 'password' }

      await expect(loginRequest(credentials)).rejects.toThrow('Internal Server Error')
    })
  })

  describe('registerUserRequest', () => {
    it('should send POST request with correct payload', async () => {
      const mockResponse = {
        idFilial: 1,
        nome: 'Nova Filial',
        login: 'novafilial@test.com',
        ativo: true,
      }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        text: () => Promise.resolve(JSON.stringify(mockResponse)),
      })

      const payload = {
        nome: 'Nova Filial',
        login: 'novafilial@test.com',
        senha: 'senha123',
        ativo: true,
      }

      const result = await registerUserRequest(payload)

      expect(mockFetch).toHaveBeenCalledWith(
        `${API_BASE_URL}/api/FILIAL`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nome: payload.nome,
            login: payload.login,
            senha: payload.senha,
            ativo: true,
          }),
        }
      )

      expect(result).toEqual(mockResponse)
    })

    it('should default ativo to true when not provided', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        text: () => Promise.resolve(JSON.stringify({})),
      })

      const payload = {
        nome: 'Filial',
        login: 'filial@test.com',
        senha: 'senha',
      }

      await registerUserRequest(payload)

      const callBody = JSON.parse(mockFetch.mock.calls[0][1].body)
      expect(callBody.ativo).toBe(true)
    })

    it('should throw error on registration failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: 'Login já existe' }),
      })

      const payload = {
        nome: 'Filial',
        login: 'existing@test.com',
        senha: 'senha',
      }

      await expect(registerUserRequest(payload)).rejects.toThrow('Login já existe')
    })

    it('should handle 204 No Content response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        text: () => Promise.resolve(''),
      })

      const payload = {
        nome: 'Filial',
        login: 'filial@test.com',
        senha: 'senha',
      }

      const result = await registerUserRequest(payload)
      expect(result).toBeUndefined()
    })

    it('should throw default error message when response has no message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON')),
        text: () => Promise.resolve(''),
      })

      const payload = {
        nome: 'Filial',
        login: 'filial@test.com',
        senha: 'senha',
      }

      await expect(registerUserRequest(payload)).rejects.toThrow('Não foi possível criar o usuário')
    })
  })
})
