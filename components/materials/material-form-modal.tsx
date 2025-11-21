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
import type { FilialResumo, MaterialConstrucaoDTO } from "@/types/api"

export interface MaterialFormData {
  codMaterial?: number
  codigoProduto: string
  nome: string
  cor?: string
  materiaPrima?: string
  valor: number
  filialId: number | null
}

interface MaterialFormModalProps {
  isOpen: boolean
  onClose: () => void
  material?: MaterialConstrucaoDTO | null
  branches: FilialResumo[]
  onSave: (material: MaterialFormData) => Promise<void>
}

const defaultForm: MaterialFormData = {
  codigoProduto: "",
  nome: "",
  cor: "",
  materiaPrima: "",
  valor: 0,
  filialId: null,
}

export function MaterialFormModal({ isOpen, onClose, material, branches, onSave }: MaterialFormModalProps) {
  const [formData, setFormData] = useState<MaterialFormData>(defaultForm)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ codigoProduto?: string; nome?: string; valor?: string; filialId?: string }>({})
  const { toast } = useToast()

  useEffect(() => {
    if (material) {
      setFormData({
        codMaterial: material.codMaterial,
        codigoProduto: material.codigoProduto,
        nome: material.nome,
        cor: material.cor ?? "",
        materiaPrima: material.materiaPrima ?? "",
        valor: material.valor,
        filialId: material.filial?.idFilial ?? null,
      })
    } else {
      setFormData(defaultForm)
    }
    setErrors({})
  }, [material, isOpen])

  const validateForm = () => {
    const newErrors: { codigoProduto?: string; nome?: string; valor?: string; filialId?: string } = {}

    if (!formData.codigoProduto.trim()) {
      newErrors.codigoProduto = "Código é obrigatório"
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
        title: material ? "Material atualizado" : "Material cadastrado",
        description: `Material "${formData.nome}" salvo com sucesso.`,
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Não foi possível salvar o material.",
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
          <DialogTitle>{material ? "Editar Material" : "Novo Material"}</DialogTitle>
          <DialogDescription>
            {material ? "Edite as informações do material." : "Preencha os dados para cadastrar um novo material."}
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
                  placeholder="Ex: MAT001"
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
                  placeholder="Ex: Cimento CP-II"
                  className={errors.nome ? "border-destructive" : ""}
                />
                {errors.nome && <p className="text-sm text-destructive mt-1">{errors.nome}</p>}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="cor" className="text-right">
                Cor
              </Label>
              <Input
                id="cor"
                value={formData.cor || ""}
                onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
                placeholder="Ex: Cinza"
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="materiaPrima" className="text-right">
                Matéria-prima
              </Label>
              <Input
                id="materiaPrima"
                value={formData.materiaPrima || ""}
                onChange={(e) => setFormData({ ...formData, materiaPrima: e.target.value })}
                placeholder="Ex: Cimento"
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
              {isLoading ? "Salvando..." : material ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
