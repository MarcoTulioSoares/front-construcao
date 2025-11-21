import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginRequest, registerUserRequest, API_BASE_URL, AUTH_BASE_URL } from '@/lib/api'

// Mock global fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('API Client - Testes Parametrizados', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  /**
   * Testes parametrizados para diferentes cenários de login
   */
  describe('loginRequest - cenários de sucesso', () => {
    it.each([
      [
        { login: 'admin@loja.com', senha: 'admin123' },
        { token: 'jwt-token-admin', expiraEm: '2024-12-31T23:59:59Z' },
        'admin'
      ],
      [
        { login: 'gerente@loja.com', senha: 'gerente456' },
        { token: 'jwt-token-gerente', expiraEm: '2024-06-30T12:00:00Z' },
        'gerente'
      ],
      [
        { login: 'funcionario', senha: 'func789' },
        { token: 'jwt-token-func', expiraEm: null },
        'funcionário sem expiração'
      ],
      [
        { login: 'loja.centro', senha: 'senha-segura' },
        { token: 'jwt-token-loja', expiraEm: '2025-01-15T08:00:00Z' },
        'loja'
      ],
    ])('deve autenticar %s com sucesso', async (credentials, mockResponse, _description) => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: () => Promise.resolve(JSON.stringify(mockResponse)),
      })

      const result = await loginRequest(credentials)

      expect(mockFetch).toHaveBeenCalledWith(
        `${AUTH_BASE_URL}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        }
      )
      expect(result.token).toBe(mockResponse.token)
    })
  })

  /**
   * Testes parametrizados para diferentes códigos de erro HTTP
   */
  describe('loginRequest - códigos de erro HTTP', () => {
    it.each([
      [400, 'Bad Request', 'requisição inválida'],
      [401, 'Credenciais inválidas', 'não autorizado'],
      [403, 'Acesso negado', 'proibido'],
      [404, 'Endpoint não encontrado', 'não encontrado'],
      [500, 'Erro interno do servidor', 'erro interno'],
      [502, 'Bad Gateway', 'gateway inválido'],
      [503, 'Serviço indisponível', 'serviço indisponível'],
    ])('deve lançar erro para status %i com mensagem "%s" (%s)', async (status, message, _description) => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status,
        json: () => Promise.resolve({ message }),
      })

      await expect(loginRequest({ login: 'user', senha: 'pass' })).rejects.toThrow(message)
    })
  })

  /**
   * Testes parametrizados para diferentes formatos de resposta de erro
   */
  describe('loginRequest - formatos de resposta de erro', () => {
    it.each([
      [
        { json: () => Promise.resolve({ message: 'Usuário não encontrado' }) },
        'Usuário não encontrado',
        'mensagem em JSON'
      ],
      [
        { json: () => Promise.resolve({ error: 'Erro sem campo message' }) },
        'Não foi possível autenticar',
        'JSON sem campo message'
      ],
      [
        {
          json: () => Promise.reject(new Error('Invalid JSON')),
          text: () => Promise.resolve('Texto de erro plano')
        },
        'Texto de erro plano',
        'fallback para texto'
      ],
      [
        {
          json: () => Promise.reject(new Error('Invalid JSON')),
          text: () => Promise.resolve('')
        },
        'Não foi possível autenticar',
        'texto vazio usa mensagem padrão'
      ],
    ])('deve processar %s resultando em erro "%s"', async (responseConfig, expectedError, _description) => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        ...responseConfig,
      })

      await expect(loginRequest({ login: 'user', senha: 'pass' })).rejects.toThrow(expectedError)
    })
  })

  /**
   * Testes parametrizados para validação de payload de registro
   */
  describe('registerUserRequest - diferentes payloads', () => {
    it.each([
      [
        { nome: 'Loja Centro', login: 'loja.centro', senha: 'senha123' },
        { nome: 'Loja Centro', login: 'loja.centro', senha: 'senha123', ativo: true },
        'sem campo ativo (deve usar true como padrão)'
      ],
      [
        { nome: 'Loja Norte', login: 'loja.norte', senha: 'norte456', ativo: true },
        { nome: 'Loja Norte', login: 'loja.norte', senha: 'norte456', ativo: true },
        'com ativo true'
      ],
      [
        { nome: 'Loja Inativa', login: 'loja.inativa', senha: 'inativa789', ativo: false },
        { nome: 'Loja Inativa', login: 'loja.inativa', senha: 'inativa789', ativo: false },
        'com ativo false (deve manter false)'
      ],
    ])('deve enviar payload correto para %s', async (input, expectedBody, _description) => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        text: () => Promise.resolve(JSON.stringify({ idFilial: 1, nome: input.nome })),
      })

      await registerUserRequest(input)

      const callBody = JSON.parse(mockFetch.mock.calls[0][1].body)
      expect(callBody).toEqual(expectedBody)
    })
  })

  /**
   * Testes parametrizados para diferentes respostas de registro
   */
  describe('registerUserRequest - respostas de sucesso', () => {
    it.each([
      [200, JSON.stringify({ idFilial: 1, nome: 'Loja' }), { idFilial: 1, nome: 'Loja' }, 'resposta 200 com corpo'],
      [201, JSON.stringify({ idFilial: 2, nome: 'Nova Loja' }), { idFilial: 2, nome: 'Nova Loja' }, 'resposta 201 criado'],
      [204, '', undefined, 'resposta 204 sem conteúdo'],
    ])('deve processar status %i corretamente (%s)', async (status, responseText, expected, _description) => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status,
        text: () => Promise.resolve(responseText),
      })

      const result = await registerUserRequest({
        nome: 'Teste',
        login: 'teste',
        senha: 'senha',
      })

      expect(result).toEqual(expected)
    })
  })

  /**
   * Testes parametrizados para erros de registro
   */
  describe('registerUserRequest - cenários de erro', () => {
    it.each([
      [400, { message: 'Login já existe' }, 'Login já existe', 'login duplicado'],
      [400, { message: 'Nome é obrigatório' }, 'Nome é obrigatório', 'campo obrigatório'],
      [400, { message: 'Senha muito curta' }, 'Senha muito curta', 'validação de senha'],
      [409, { message: 'Conflito: registro já existe' }, 'Conflito: registro já existe', 'conflito'],
      [422, { message: 'Dados inválidos' }, 'Dados inválidos', 'entidade não processável'],
      [500, {}, 'Não foi possível criar o usuário', 'erro interno sem mensagem'],
    ])('deve lançar erro para status %i com "%s" (%s)', async (status, errorBody, expectedError, _description) => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status,
        json: () => Promise.resolve(errorBody),
      })

      await expect(registerUserRequest({
        nome: 'Teste',
        login: 'teste',
        senha: 'senha',
      })).rejects.toThrow(expectedError)
    })
  })

  /**
   * Testes parametrizados para validação de URLs base
   */
  describe('URLs de configuração', () => {
    it.each([
      [API_BASE_URL, 'API_BASE_URL', 'http://localhost:8090'],
      [AUTH_BASE_URL, 'AUTH_BASE_URL', 'http://localhost:8089'],
    ])('%s deve estar definida', (url, name, _defaultValue) => {
      expect(url).toBeDefined()
      expect(typeof url).toBe('string')
      expect(url.length).toBeGreaterThan(0)
    })
  })
})
