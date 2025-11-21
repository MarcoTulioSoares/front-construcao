"use client"

import { useCallback, useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { MaterialsTable } from "@/components/materials/materials-table"
import { MaterialFormModal, type MaterialFormData } from "@/components/materials/material-form-modal"
import { useAuthorizedFetch } from "@/hooks/use-api"
import { useToast } from "@/hooks/use-toast"
import type { FilialResumo, MaterialConstrucaoDTO } from "@/types/api"

export default function MaterialsPage() {
  const authorizedFetch = useAuthorizedFetch()
  const { toast } = useToast()

  const [materials, setMaterials] = useState<MaterialConstrucaoDTO[]>([])
  const [branches, setBranches] = useState<FilialResumo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialConstrucaoDTO | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [materialsResponse, branchesResponse] = await Promise.all([
        authorizedFetch<MaterialConstrucaoDTO[]>("/api/MATERIAL-CONSTRUCAO"),
        authorizedFetch<FilialResumo[]>("/api/FILIAL"),
      ])

      setMaterials(materialsResponse)
      setBranches(branchesResponse)
    } catch (error) {
      toast({
        title: "Erro ao carregar materiais",
        description: error instanceof Error ? error.message : "Não foi possível carregar os dados.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [authorizedFetch, toast])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleEdit = (material: MaterialConstrucaoDTO) => {
    setSelectedMaterial(material)
    setIsFormModalOpen(true)
  }

  const handleDelete = async (material: MaterialConstrucaoDTO) => {
    try {
      await authorizedFetch(`/api/MATERIAL-CONSTRUCAO/${material.codMaterial}`, { method: "DELETE" })
      toast({
        title: "Material removido",
        description: `${material.nome} foi excluído.`,
      })
      await loadData()
    } catch (error) {
      toast({
        title: "Erro ao excluir",
        description: error instanceof Error ? error.message : "Não foi possível excluir o material.",
        variant: "destructive",
      })
    }
  }

  const handleSave = async (data: MaterialFormData) => {
    const payload = {
      codMaterial: data.codMaterial,
      codigoProduto: data.codigoProduto,
      nome: data.nome,
      cor: data.cor,
      materiaPrima: data.materiaPrima,
      valor: data.valor,
      filial: data.filialId ? { idFilial: data.filialId } : null,
    }

    if (!payload.filial) {
      throw new Error("Selecione uma filial para o material.")
    }

    if (data.codMaterial) {
      await authorizedFetch(`/api/MATERIAL-CONSTRUCAO/${data.codMaterial}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    } else {
      await authorizedFetch("/api/MATERIAL-CONSTRUCAO", {
        method: "POST",
        body: JSON.stringify(payload),
      })
    }

    await loadData()
  }

  const handleNewMaterial = () => {
    setSelectedMaterial(null)
    setIsFormModalOpen(true)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Materiais</h1>
            <p className="text-muted-foreground">Controle o inventário de materiais de construção.</p>
          </div>
          <Button onClick={handleNewMaterial} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Novo Material
          </Button>
        </div>

        <MaterialsTable materials={materials} isLoading={isLoading} onEdit={handleEdit} onDelete={handleDelete} />

        <MaterialFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          material={selectedMaterial}
          branches={branches}
          onSave={handleSave}
        />
      </div>
    </DashboardLayout>
  )
}
