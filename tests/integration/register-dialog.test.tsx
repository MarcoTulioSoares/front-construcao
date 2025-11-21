import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterDialog, type RegisterFormData } from '@/components/auth/register-dialog'

// Mock do hook useToast
const mockToast = vi.fn()
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: mockToast,
  }),
}))

/**
 * TESTES DE INTEGRAÇÃO - RegisterDialog
 *
 * Testa a integração entre:
 * - Componente RegisterDialog
 * - Validação de formulário
 * - Callback de registro
 * - Sistema de notificações (toast)
 * - Estado do formulário
 */
describe('RegisterDialog - Testes de Integração', () => {
  const mockOnClose = vi.fn()
  const mockOnRegister = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockOnRegister.mockResolvedValue(undefined)
  })

  describe('Integração: Formulário e Validação', () => {
    it('deve exibir erros de validação quando campos obrigatórios estão vazios', async () => {
      const user = userEvent.setup()

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Tenta submeter formulário vazio
      const submitButton = screen.getByRole('button', { name: /criar usuário/i })
      await user.click(submitButton)

      // Verifica mensagens de erro de validação
      await waitFor(() => {
        expect(screen.getByText('Informe o nome da filial/usuário.')).toBeInTheDocument()
      })
      expect(screen.getByText('Informe um login.')).toBeInTheDocument()
      expect(screen.getByText('Informe uma senha.')).toBeInTheDocument()

      // Callback não deve ter sido chamado
      expect(mockOnRegister).not.toHaveBeenCalled()
    })

    it('deve validar que as senhas são iguais', async () => {
      const user = userEvent.setup()

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche campos com senhas diferentes
      await user.type(screen.getByLabelText(/^nome$/i), 'Loja Teste')
      await user.type(screen.getByLabelText(/^login$/i), 'loja.teste')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha123')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha456')

      // Tenta submeter
      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      // Verifica erro de senhas não conferem
      await waitFor(() => {
        expect(screen.getByText('As senhas devem ser iguais.')).toBeInTheDocument()
      })

      expect(mockOnRegister).not.toHaveBeenCalled()
    })

    it('deve submeter formulário válido com todos os campos preenchidos', async () => {
      const user = userEvent.setup()

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche todos os campos corretamente
      await user.type(screen.getByLabelText(/^nome$/i), 'Loja Centro')
      await user.type(screen.getByLabelText(/^login$/i), 'loja.centro')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha-segura')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha-segura')

      // Submete o formulário
      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      // Verifica que o callback foi chamado com os dados corretos
      await waitFor(() => {
        expect(mockOnRegister).toHaveBeenCalledWith({
          nome: 'Loja Centro',
          login: 'loja.centro',
          senha: 'senha-segura',
          confirmarSenha: 'senha-segura',
        })
      })
    })
  })

  describe('Integração: Formulário e Toast Notifications', () => {
    it('deve exibir toast de sucesso após registro bem-sucedido', async () => {
      const user = userEvent.setup()
      mockOnRegister.mockResolvedValueOnce(undefined)

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche e submete formulário válido
      await user.type(screen.getByLabelText(/^nome$/i), 'Nova Filial')
      await user.type(screen.getByLabelText(/^login$/i), 'nova.filial')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha123')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha123')
      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      // Verifica que toast de sucesso foi chamado
      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: 'Usuário criado com sucesso',
          description: 'Você já pode acessar o painel com as novas credenciais.',
        })
      })

      // Verifica que o dialog foi fechado
      expect(mockOnClose).toHaveBeenCalled()
    })

    it('deve exibir toast de erro quando registro falha', async () => {
      const user = userEvent.setup()
      mockOnRegister.mockRejectedValueOnce(new Error('Login já existe'))

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche e submete formulário válido
      await user.type(screen.getByLabelText(/^nome$/i), 'Filial Duplicada')
      await user.type(screen.getByLabelText(/^login$/i), 'login.existente')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha123')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha123')
      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      // Verifica que toast de erro foi chamado
      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: 'Erro ao criar usuário',
          description: 'Login já existe',
          variant: 'destructive',
        })
      })

      // Dialog não deve fechar em caso de erro
      expect(mockOnClose).not.toHaveBeenCalled()
    })

    it('deve exibir mensagem genérica quando erro não tem message', async () => {
      const user = userEvent.setup()
      mockOnRegister.mockRejectedValueOnce('Erro sem estrutura')

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      await user.type(screen.getByLabelText(/^nome$/i), 'Filial')
      await user.type(screen.getByLabelText(/^login$/i), 'filial')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha')
      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: 'Erro ao criar usuário',
          description: 'Tente novamente em instantes.',
          variant: 'destructive',
        })
      })
    })
  })

  describe('Integração: Estado do formulário e UI', () => {
    it('deve mostrar estado de loading durante submissão', async () => {
      const user = userEvent.setup()

      // Mock que demora para resolver
      let resolveRegister: () => void
      mockOnRegister.mockImplementation(
        () => new Promise<void>((resolve) => {
          resolveRegister = resolve
        })
      )

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche formulário
      await user.type(screen.getByLabelText(/^nome$/i), 'Filial')
      await user.type(screen.getByLabelText(/^login$/i), 'filial')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha')

      // Submete o formulário
      const submitButton = screen.getByRole('button', { name: /criar usuário/i })
      await user.click(submitButton)

      // Verifica estado de loading
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /salvando/i })).toBeInTheDocument()
      })

      // Botões devem estar desabilitados durante loading
      expect(screen.getByRole('button', { name: /salvando/i })).toBeDisabled()
      expect(screen.getByRole('button', { name: /cancelar/i })).toBeDisabled()

      // Resolve o registro
      resolveRegister!()

      // Após resolver, o dialog deve fechar
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled()
      })
    })

    it('deve limpar formulário quando dialog é fechado e reaberto', async () => {
      const user = userEvent.setup()

      const { rerender } = render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche alguns campos
      await user.type(screen.getByLabelText(/^nome$/i), 'Dados Parciais')
      await user.type(screen.getByLabelText(/^login$/i), 'parcial')

      // Fecha o dialog
      rerender(
        <RegisterDialog
          isOpen={false}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Reabre o dialog
      rerender(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Campos devem estar vazios
      await waitFor(() => {
        expect(screen.getByLabelText(/^nome$/i)).toHaveValue('')
      })
      expect(screen.getByLabelText(/^login$/i)).toHaveValue('')
    })

    it('deve fechar dialog ao clicar em Cancelar', async () => {
      const user = userEvent.setup()

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      await user.click(screen.getByRole('button', { name: /cancelar/i }))

      expect(mockOnClose).toHaveBeenCalled()
      expect(mockOnRegister).not.toHaveBeenCalled()
    })
  })

  describe('Integração: Fluxo completo de registro', () => {
    it('deve completar fluxo: preencher -> validar -> submeter -> sucesso -> fechar', async () => {
      const user = userEvent.setup()
      const registeredData: RegisterFormData[] = []

      mockOnRegister.mockImplementation(async (data: RegisterFormData) => {
        registeredData.push(data)
      })

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Passo 1: Preencher formulário
      await user.type(screen.getByLabelText(/^nome$/i), 'Filial Completa')
      await user.type(screen.getByLabelText(/^login$/i), 'filial.completa')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha-forte-123')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha-forte-123')

      // Passo 2: Submeter
      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      // Passo 3: Verificar dados registrados
      await waitFor(() => {
        expect(registeredData).toHaveLength(1)
      })

      expect(registeredData[0]).toEqual({
        nome: 'Filial Completa',
        login: 'filial.completa',
        senha: 'senha-forte-123',
        confirmarSenha: 'senha-forte-123',
      })

      // Passo 4: Verificar toast de sucesso
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Usuário criado com sucesso',
        })
      )

      // Passo 5: Verificar que dialog fechou
      expect(mockOnClose).toHaveBeenCalled()
    })

    it('deve tratar espaços em branco no nome e login', async () => {
      const user = userEvent.setup()

      render(
        <RegisterDialog
          isOpen={true}
          onClose={mockOnClose}
          onRegister={mockOnRegister}
        />
      )

      // Preenche com espaços extras
      await user.type(screen.getByLabelText(/^nome$/i), '  Filial com Espaços  ')
      await user.type(screen.getByLabelText(/^login$/i), '  login.espacos  ')
      await user.type(screen.getByLabelText(/^senha$/i), 'senha123')
      await user.type(screen.getByLabelText(/confirmar senha/i), 'senha123')

      await user.click(screen.getByRole('button', { name: /criar usuário/i }))

      // Verifica que os valores foram trimados
      await waitFor(() => {
        expect(mockOnRegister).toHaveBeenCalledWith(
          expect.objectContaining({
            nome: 'Filial com Espaços',
            login: 'login.espacos',
          })
        )
      })
    })
  })
})
