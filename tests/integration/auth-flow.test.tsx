import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderHook } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/hooks/use-auth'
import * as api from '@/lib/api'

// Mock do módulo de API
vi.mock('@/lib/api', () => ({
  loginRequest: vi.fn(),
  registerUserRequest: vi.fn(),
  API_BASE_URL: 'http://localhost:8090',
  AUTH_BASE_URL: 'http://localhost:8089',
}))

const mockLoginRequest = vi.mocked(api.loginRequest)
const mockRegisterUserRequest = vi.mocked(api.registerUserRequest)

/**
 * TESTES DE INTEGRAÇÃO
 *
 * Estes testes verificam a integração entre múltiplos componentes
 * e sistemas trabalhando juntos:
 * - AuthProvider (Context)
 * - useAuth (Hook)
 * - localStorage (Browser API)
 * - API requests (Network layer)
 */
describe('Fluxo de Autenticação - Testes de Integração', () => {
  // Armazena os dados do localStorage para verificação
  let localStorageData: Record<string, string> = {}

  beforeEach(() => {
    vi.clearAllMocks()
    localStorageData = {}

    // Mock completo do localStorage
    const localStorageMock = {
      getItem: vi.fn((key: string) => localStorageData[key] ?? null),
      setItem: vi.fn((key: string, value: string) => {
        localStorageData[key] = value
      }),
      removeItem: vi.fn((key: string) => {
        delete localStorageData[key]
      }),
      clear: vi.fn(() => {
        localStorageData = {}
      }),
      length: 0,
      key: vi.fn(),
    }

    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  )

  describe('Integração: Login completo (Hook + API + localStorage)', () => {
    it('deve realizar login, armazenar token e atualizar estado do contexto', async () => {
      // Simula resposta da API
      mockLoginRequest.mockResolvedValueOnce({
        token: 'integration-test-token',
        tipo: 'Bearer',
        expiraEm: '2024-12-31T23:59:59Z',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      // Aguarda carregamento inicial
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Estado inicial deve estar não autenticado
      expect(result.current.isAuthenticated).toBe(false)
      expect(result.current.token).toBeNull()

      // Executa o login
      await act(async () => {
        await result.current.signIn({
          login: 'usuario@teste.com',
          senha: 'senha-segura-123',
        })
      })

      // Verifica que a API foi chamada corretamente
      expect(mockLoginRequest).toHaveBeenCalledWith({
        login: 'usuario@teste.com',
        senha: 'senha-segura-123',
      })

      // Verifica que o estado do contexto foi atualizado
      expect(result.current.token).toBe('integration-test-token')
      expect(result.current.loginName).toBe('usuario@teste.com')
      expect(result.current.expiresAt).toBe('2024-12-31T23:59:59Z')
      expect(result.current.isAuthenticated).toBe(true)

      // Verifica que o localStorage foi atualizado
      expect(window.localStorage.setItem).toHaveBeenCalledWith(
        'store-management-dashboard/auth',
        expect.stringContaining('integration-test-token')
      )

      // Verifica o conteúdo armazenado
      const storedData = JSON.parse(localStorageData['store-management-dashboard/auth'])
      expect(storedData).toEqual({
        token: 'integration-test-token',
        login: 'usuario@teste.com',
        expiresAt: '2024-12-31T23:59:59Z',
      })
    })

    it('deve persistir sessão e restaurar ao recarregar (simulação)', async () => {
      // Pré-popula o localStorage como se fosse uma sessão existente
      const existingSession = {
        token: 'existing-session-token',
        login: 'usuario.persistido@teste.com',
        expiresAt: '2025-01-15T12:00:00Z',
      }
      localStorageData['store-management-dashboard/auth'] = JSON.stringify(existingSession)

      const { result } = renderHook(() => useAuth(), { wrapper })

      // Aguarda o carregamento que lê do localStorage
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Verifica que a sessão foi restaurada do localStorage
      expect(result.current.token).toBe('existing-session-token')
      expect(result.current.loginName).toBe('usuario.persistido@teste.com')
      expect(result.current.expiresAt).toBe('2025-01-15T12:00:00Z')
      expect(result.current.isAuthenticated).toBe(true)

      // Não deve ter chamado a API (sessão já existia)
      expect(mockLoginRequest).not.toHaveBeenCalled()
    })

    it('deve fazer logout e limpar tanto estado quanto localStorage', async () => {
      // Inicia com sessão existente
      localStorageData['store-management-dashboard/auth'] = JSON.stringify({
        token: 'token-para-logout',
        login: 'usuario@logout.com',
        expiresAt: '2024-12-31T23:59:59Z',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Confirma que está autenticado
      expect(result.current.isAuthenticated).toBe(true)

      // Executa logout
      act(() => {
        result.current.signOut()
      })

      // Verifica que o estado foi limpo
      expect(result.current.token).toBeNull()
      expect(result.current.loginName).toBeNull()
      expect(result.current.expiresAt).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)

      // Verifica que o localStorage foi limpo
      expect(window.localStorage.removeItem).toHaveBeenCalledWith('store-management-dashboard/auth')
    })
  })

  describe('Integração: Tratamento de erros no fluxo de autenticação', () => {
    it('deve manter estado limpo quando API retorna erro de credenciais', async () => {
      mockLoginRequest.mockRejectedValueOnce(new Error('Credenciais inválidas'))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Tenta fazer login com erro
      await expect(
        act(async () => {
          await result.current.signIn({
            login: 'usuario@invalido.com',
            senha: 'senha-errada',
          })
        })
      ).rejects.toThrow('Credenciais inválidas')

      // Estado deve permanecer não autenticado
      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)

      // localStorage não deve ter sido alterado
      expect(window.localStorage.setItem).not.toHaveBeenCalled()
    })

    it('deve limpar sessão corrompida do localStorage', async () => {
      // Simula dados corrompidos no localStorage
      localStorageData['store-management-dashboard/auth'] = 'dados-invalidos-nao-json'

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Deve ter limpado os dados corrompidos
      expect(window.localStorage.removeItem).toHaveBeenCalledWith('store-management-dashboard/auth')

      // Estado deve estar limpo
      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('deve tratar erro de rede durante login', async () => {
      mockLoginRequest.mockRejectedValueOnce(new Error('Network Error'))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      await expect(
        act(async () => {
          await result.current.signIn({
            login: 'usuario@teste.com',
            senha: 'senha123',
          })
        })
      ).rejects.toThrow('Network Error')

      expect(result.current.isAuthenticated).toBe(false)
    })
  })

  describe('Integração: Múltiplas operações sequenciais', () => {
    it('deve permitir login, logout e novo login com usuário diferente', async () => {
      // Configura mock para dois logins diferentes
      mockLoginRequest
        .mockResolvedValueOnce({
          token: 'token-usuario-1',
          tipo: 'Bearer',
          expiraEm: '2024-12-31T23:59:59Z',
        })
        .mockResolvedValueOnce({
          token: 'token-usuario-2',
          tipo: 'Bearer',
          expiraEm: '2025-06-30T12:00:00Z',
        })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Primeiro login
      await act(async () => {
        await result.current.signIn({ login: 'usuario1@teste.com', senha: 'senha1' })
      })

      expect(result.current.token).toBe('token-usuario-1')
      expect(result.current.loginName).toBe('usuario1@teste.com')

      // Logout
      act(() => {
        result.current.signOut()
      })

      expect(result.current.token).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)

      // Segundo login com usuário diferente
      await act(async () => {
        await result.current.signIn({ login: 'usuario2@teste.com', senha: 'senha2' })
      })

      expect(result.current.token).toBe('token-usuario-2')
      expect(result.current.loginName).toBe('usuario2@teste.com')
      expect(result.current.expiresAt).toBe('2025-06-30T12:00:00Z')

      // Verifica que a API foi chamada duas vezes
      expect(mockLoginRequest).toHaveBeenCalledTimes(2)
    })
  })

  describe('Integração: Registro e Login automático', () => {
    it('deve registrar novo usuário e conseguir logar em sequência', async () => {
      // Mock para registro retornando dados da filial criada
      mockRegisterUserRequest.mockResolvedValueOnce({
        idFilial: 1,
        nome: 'Nova Filial',
        ferramentas: [],
        materiais: [],
      })

      // Mock para login após registro
      mockLoginRequest.mockResolvedValueOnce({
        token: 'token-novo-usuario',
        tipo: 'Bearer',
        expiraEm: '2024-12-31T23:59:59Z',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Registra novo usuário via API diretamente
      await api.registerUserRequest({
        nome: 'Nova Filial',
        login: 'nova.filial@teste.com',
        senha: 'senha-nova-123',
        ativo: true,
      })

      // Verifica que registro foi chamado
      expect(mockRegisterUserRequest).toHaveBeenCalledWith({
        nome: 'Nova Filial',
        login: 'nova.filial@teste.com',
        senha: 'senha-nova-123',
        ativo: true,
      })

      // Agora faz login com o novo usuário
      await act(async () => {
        await result.current.signIn({
          login: 'nova.filial@teste.com',
          senha: 'senha-nova-123',
        })
      })

      // Verifica que está autenticado
      expect(result.current.isAuthenticated).toBe(true)
      expect(result.current.token).toBe('token-novo-usuario')
    })
  })

  describe('Integração: Contexto compartilhado entre componentes', () => {
    // Componente de teste que exibe o estado de autenticação
    function AuthStatusDisplay() {
      const { isAuthenticated, loginName, token } = useAuth()
      return (
        <div>
          <span data-testid="auth-status">{isAuthenticated ? 'Autenticado' : 'Não autenticado'}</span>
          <span data-testid="login-name">{loginName ?? 'Nenhum'}</span>
          <span data-testid="has-token">{token ? 'Sim' : 'Não'}</span>
        </div>
      )
    }

    // Componente de teste para ações de login/logout
    function AuthActions() {
      const { signIn, signOut, isAuthenticated } = useAuth()

      const handleLogin = async () => {
        await signIn({ login: 'componente@teste.com', senha: 'senha123' })
      }

      return (
        <div>
          <button onClick={handleLogin} data-testid="btn-login">Login</button>
          <button onClick={signOut} data-testid="btn-logout">Logout</button>
          <span data-testid="is-auth">{isAuthenticated ? 'true' : 'false'}</span>
        </div>
      )
    }

    it('deve sincronizar estado entre múltiplos componentes no mesmo provider', async () => {
      mockLoginRequest.mockResolvedValueOnce({
        token: 'token-compartilhado',
        tipo: 'Bearer',
        expiraEm: '2024-12-31T23:59:59Z',
      })

      const user = userEvent.setup()

      render(
        <AuthProvider>
          <AuthStatusDisplay />
          <AuthActions />
        </AuthProvider>
      )

      // Estado inicial
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('Não autenticado')
      })
      expect(screen.getByTestId('login-name')).toHaveTextContent('Nenhum')
      expect(screen.getByTestId('has-token')).toHaveTextContent('Não')

      // Clica no botão de login
      await user.click(screen.getByTestId('btn-login'))

      // Aguarda atualização do estado em ambos os componentes
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('Autenticado')
      })

      expect(screen.getByTestId('login-name')).toHaveTextContent('componente@teste.com')
      expect(screen.getByTestId('has-token')).toHaveTextContent('Sim')
      expect(screen.getByTestId('is-auth')).toHaveTextContent('true')

      // Clica no botão de logout
      await user.click(screen.getByTestId('btn-logout'))

      // Verifica que ambos os componentes atualizaram
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('Não autenticado')
      })
      expect(screen.getByTestId('login-name')).toHaveTextContent('Nenhum')
      expect(screen.getByTestId('is-auth')).toHaveTextContent('false')
    })
  })
})
