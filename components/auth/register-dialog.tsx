"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

export interface RegisterFormData {
  nome: string
  login: string
  senha: string
  confirmarSenha: string
}

interface RegisterDialogProps {
  isOpen: boolean
  onClose: () => void
  onRegister: (data: RegisterFormData) => Promise<void>
}

const defaultValues: RegisterFormData = {
  nome: "",
  login: "",
  senha: "",
  confirmarSenha: "",
}

export function RegisterDialog({ isOpen, onClose, onRegister }: RegisterDialogProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState<RegisterFormData>(defaultValues)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({})

  useEffect(() => {
    if (!isOpen) {
      setFormData(defaultValues)
      setErrors({})
      setIsSubmitting(false)
    }
  }, [isOpen])

  const validate = () => {
    const newErrors: Partial<Record<keyof RegisterFormData, string>> = {}
    if (!formData.nome.trim()) {
      newErrors.nome = "Informe o nome da filial/usuário."
    }
    if (!formData.login.trim()) {
      newErrors.login = "Informe um login."
    }
    if (!formData.senha.trim()) {
      newErrors.senha = "Informe uma senha."
    }
    if (formData.senha && formData.confirmarSenha !== formData.senha) {
      newErrors.confirmarSenha = "As senhas devem ser iguais."
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validate()) {
      return
    }
    setIsSubmitting(true)
    try {
      await onRegister({
        nome: formData.nome.trim(),
        login: formData.login.trim(),
        senha: formData.senha,
        confirmarSenha: formData.confirmarSenha,
      })
      toast({
        title: "Usuário criado com sucesso",
        description: "Você já pode acessar o painel com as novas credenciais.",
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erro ao criar usuário",
        description: error instanceof Error ? error.message : "Tente novamente em instantes.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Criar conta</DialogTitle>
          <DialogDescription>Cadastre uma nova filial/usuário para acessar o dashboard.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input
              id="nome"
              value={formData.nome}
              onChange={(event) => setFormData((prev) => ({ ...prev, nome: event.target.value }))}
              placeholder="Loja Centro"
              className={errors.nome ? "border-destructive" : ""}
            />
            {errors.nome && <p className="text-sm text-destructive">{errors.nome}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="login">Login</Label>
            <Input
              id="login"
              value={formData.login}
              onChange={(event) => setFormData((prev) => ({ ...prev, login: event.target.value }))}
              placeholder="ex: loja.centro"
              autoComplete="off"
              className={errors.login ? "border-destructive" : ""}
            />
            {errors.login && <p className="text-sm text-destructive">{errors.login}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <Input
              id="senha"
              type="password"
              value={formData.senha}
              onChange={(event) => setFormData((prev) => ({ ...prev, senha: event.target.value }))}
              placeholder="••••••••"
              autoComplete="new-password"
              className={errors.senha ? "border-destructive" : ""}
            />
            {errors.senha && <p className="text-sm text-destructive">{errors.senha}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmarSenha">Confirmar senha</Label>
            <Input
              id="confirmarSenha"
              type="password"
              value={formData.confirmarSenha}
              onChange={(event) => setFormData((prev) => ({ ...prev, confirmarSenha: event.target.value }))}
              placeholder="••••••••"
              autoComplete="new-password"
              className={errors.confirmarSenha ? "border-destructive" : ""}
            />
            {errors.confirmarSenha && <p className="text-sm text-destructive">{errors.confirmarSenha}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : "Criar usuário"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
