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
import type { FerramentaDTO, FilialResumo } from "@/types/api"

export interface ToolFormData {
  codFerramenta?: number
  codigoProduto: string
  nome: string
  marca?: string
  valor: number
  qtdPacote?: number
  filialId: number | null
}

interface ToolFormModalProps {
  isOpen: boolean
  onClose: () => void
  tool?: FerramentaDTO | null
  branches: FilialResumo[]
  onSave: (tool: ToolFormData) => Promise<void>
}

const defaultForm: ToolFormData = {
  codigoProduto: "",
  nome: "",
  marca: "",
  valor: 0,
  qtdPacote: 0,
  filialId: null,
}

export function ToolFormModal({ isOpen, onClose, tool, branches, onSave }: ToolFormModalProps) {
  const [formData, setFormData] = useState<ToolFormData>(defaultForm)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ codigoProduto?: string; nome?: string; valor?: string; filialId?: string }>({})
  const { toast } = useToast()

  useEffect(() => {
    if (tool) {
      setFormData({
        codFerramenta: tool.codFerramenta,
        codigoProduto: tool.codigoProduto,
        nome: tool.nome,
        marca: tool.marca ?? "",
        valor: tool.valor,
        qtdPacote: tool.qtdPacote ?? 0,
        filialId: tool.filial?.idFilial ?? null,
      })
    } else {
      setFormData(defaultForm)
    }
    setErrors({})
  }, [tool, isOpen])

  const validateForm = () => {
    const newErrors: { codigoProduto?: string; nome?: string; valor?: string; filialId?: string } = {}

    if (!formData.codigoProduto.trim()) {
      newErrors.codigoProduto = "Código do produto é obrigatório"
    }

    if (!formData.nome.trim()) {
      newErrors.nome = "Nome é obrigatório"
    }

    if (formData.valor <= 0) {
      newErrors.valor = "Valor deve ser maior que zero"
    }

    if (!formData.filialId) {
      newErrors.filialId = "Selecione uma filial"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleValueChange = (value: string) => {
    const normalized = value.replace(/[^\d.,]/g, "").replace(",", ".")
    const numericValue = Number.parseFloat(normalized)
    if (!Number.isNaN(numericValue)) {
      setFormData((prev) => ({ ...prev, valor: numericValue }))
    } else if (value === "") {
      setFormData((prev) => ({ ...prev, valor: 0 }))
    }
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
        title: tool ? "Ferramenta atualizada" : "Ferramenta cadastrada",
        description: `Ferramenta "${formData.nome}" salva com sucesso.`,
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Não foi possível salvar a ferramenta.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{tool ? "Editar Ferramenta" : "Nova Ferramenta"}</DialogTitle>
          <DialogDescription>
            {tool ? "Atualize os dados da ferramenta." : "Preencha as informações para cadastrar uma nova ferramenta."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="codigoProduto" className="text-right">
                Código *
              </Label>
              <div className="col-span-3">
                <Input
                  id="codigoProduto"
                  value={formData.codigoProduto}
                  onChange={(e) => setFormData({ ...formData, codigoProduto: e.target.value })}
                  placeholder="Ex: FER001"
                  className={errors.codigoProduto ? "border-destructive" : ""}
                />
                {errors.codigoProduto && <p className="text-sm text-destructive mt-1">{errors.codigoProduto}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="nome" className="text-right">
                Nome *
              </Label>
              <div className="col-span-3">
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: Furadeira Bosch GSB 550"
                  className={errors.nome ? "border-destructive" : ""}
                />
                {errors.nome && <p className="text-sm text-destructive mt-1">{errors.nome}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="marca" className="text-right">
                Marca
              </Label>
              <Input
                id="marca"
                value={formData.marca || ""}
                onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                placeholder="Ex: Bosch"
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="valor" className="text-right">
                Valor *
              </Label>
              <div className="col-span-3">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">R$</span>
                  <Input
                    id="valor"
                    type="text"
                    value={Number.isFinite(formData.valor) ? formData.valor.toFixed(2) : ""}
                    onChange={(e) => handleValueChange(e.target.value)}
                    placeholder="0,00"
                    className={`pl-10 ${errors.valor ? "border-destructive" : ""}`}
                  />
                </div>
                {errors.valor && <p className="text-sm text-destructive mt-1">{errors.valor}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="qtdPacote" className="text-right">
                Quantidade
              </Label>
              <Input
                id="qtdPacote"
                type="number"
                min="0"
                value={formData.qtdPacote ?? 0}
                onChange={(e) =>
                  setFormData({ ...formData, qtdPacote: e.target.value ? Number.parseInt(e.target.value) : 0 })
                }
                placeholder="0"
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="filial" className="text-right">
                Filial *
              </Label>
              <div className="col-span-3">
                <Select
                  value={formData.filialId?.toString() ?? ""}
                  onValueChange={(value) =>
                    setFormData({ ...formData, filialId: value ? Number.parseInt(value) : null })
                  }
                >
                  <SelectTrigger className={errors.filialId ? "border-destructive" : ""}>
                    <SelectValue placeholder="Selecione uma filial" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.idFilial} value={branch.idFilial.toString()}>
                        {branch.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.filialId && <p className="text-sm text-destructive mt-1">{errors.filialId}</p>}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : tool ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
