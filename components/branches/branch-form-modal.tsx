"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

export interface BranchFormData {
  idFilial?: number
  nome: string
  login: string
  senha?: string
  ativo: boolean
}

interface BranchFormModalProps {
  isOpen: boolean
  onClose: () => void
  branch?: BranchFormData | null
  onSave: (branch: BranchFormData) => Promise<void>
}

const defaultForm: BranchFormData = {
  nome: "",
  login: "",
  senha: "",
  ativo: true,
}

export function BranchFormModal({ isOpen, onClose, branch, onSave }: BranchFormModalProps) {
  const [formData, setFormData] = useState<BranchFormData>(defaultForm)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ nome?: string; login?: string; senha?: string }>({})
  const { toast } = useToast()

  useEffect(() => {
    if (branch) {
      setFormData({
        idFilial: branch.idFilial,
        nome: branch.nome,
        login: branch.login,
        senha: "",
        ativo: branch.ativo,
      })
    } else {
      setFormData(defaultForm)
    }
    setErrors({})
  }, [branch, isOpen])

  const validateForm = () => {
    const newErrors: { nome?: string; login?: string; senha?: string } = {}

    if (!formData.nome.trim()) {
      newErrors.nome = "Nome da filial é obrigatório"
    }

    if (!formData.login.trim()) {
      newErrors.login = "Login é obrigatório"
    }

    if (!branch && (!formData.senha || !formData.senha.trim())) {
      newErrors.senha = "Senha é obrigatória para novas filiais"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    try {
      await onSave(formData)
      toast({
        title: branch ? "Filial atualizada" : "Filial criada",
        description: branch
          ? `A filial "${formData.nome}" foi atualizada com sucesso.`
          : `A filial "${formData.nome}" foi criada com sucesso.`,
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erro",
        description:
          error instanceof Error ? error.message : "Ocorreu um erro ao salvar a filial. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{branch ? "Editar Filial" : "Nova Filial"}</DialogTitle>
          <DialogDescription>
            {branch
              ? "Atualize os dados da filial e salve as alterações."
              : "Preencha as informações para cadastrar uma nova filial."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {branch?.idFilial && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="id" className="text-right">
                  ID
                </Label>
                <Input id="id" value={branch.idFilial} disabled className="col-span-3 bg-muted" />
              </div>
            )}

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="nome" className="text-right">
                Nome *
              </Label>
              <div className="col-span-3">
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(event) => setFormData({ ...formData, nome: event.target.value })}
                  placeholder="Digite o nome da filial"
                  className={errors.nome ? "border-destructive" : ""}
                />
                {errors.nome && <p className="text-sm text-destructive mt-1">{errors.nome}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="login" className="text-right">
                Login *
              </Label>
              <div className="col-span-3">
                <Input
                  id="login"
                  value={formData.login}
                  onChange={(event) => setFormData({ ...formData, login: event.target.value })}
                  placeholder="usuário da filial"
                  className={errors.login ? "border-destructive" : ""}
                  autoComplete="off"
                />
                {errors.login && <p className="text-sm text-destructive mt-1">{errors.login}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="senha" className="text-right">
                Senha {branch ? "(opcional)" : "*"}
              </Label>
              <div className="col-span-3">
                <Input
                  id="senha"
                  type="password"
                  value={formData.senha ?? ""}
                  onChange={(event) => setFormData({ ...formData, senha: event.target.value })}
                  placeholder={branch ? "Informe para alterar a senha" : "Senha inicial"}
                  className={errors.senha ? "border-destructive" : ""}
                  autoComplete="new-password"
                />
                {errors.senha && <p className="text-sm text-destructive mt-1">{errors.senha}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <div className="col-span-3">
                <Select
                  value={formData.ativo ? "ativa" : "inativa"}
                  onValueChange={(value) => setFormData({ ...formData, ativo: value === "ativa" })}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativa">Ativa</SelectItem>
                    <SelectItem value="inativa">Inativa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : branch ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
