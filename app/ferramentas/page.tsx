"use client"

import { useCallback, useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { ToolsTable } from "@/components/tools/tools-table"
import { ToolFormModal, type ToolFormData } from "@/components/tools/tool-form-modal"
import { useAuthorizedFetch } from "@/hooks/use-api"
import { useToast } from "@/hooks/use-toast"
import type { FerramentaDTO, FilialResumo } from "@/types/api"

export default function ToolsPage() {
  const authorizedFetch = useAuthorizedFetch()
  const { toast } = useToast()

  const [tools, setTools] = useState<FerramentaDTO[]>([])
  const [branches, setBranches] = useState<FilialResumo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [selectedTool, setSelectedTool] = useState<FerramentaDTO | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [toolsResponse, branchesResponse] = await Promise.all([
        authorizedFetch<FerramentaDTO[]>("/api/FERRAMENTA"),
        authorizedFetch<FilialResumo[]>("/api/FILIAL"),
      ])

      setTools(toolsResponse)
      setBranches(branchesResponse)
    } catch (error) {
      toast({
        title: "Erro ao carregar ferramentas",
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

  const handleEdit = (tool: FerramentaDTO) => {
    setSelectedTool(tool)
    setIsFormModalOpen(true)
  }

  const handleDelete = async (tool: FerramentaDTO) => {
    try {
      await authorizedFetch(`/api/FERRAMENTA/${tool.codFerramenta}`, { method: "DELETE" })
      toast({
        title: "Ferramenta removida",
        description: `${tool.nome} foi excluída.`,
      })
      await loadData()
    } catch (error) {
      toast({
        title: "Erro ao excluir",
        description: error instanceof Error ? error.message : "Não foi possível excluir a ferramenta.",
        variant: "destructive",
      })
    }
  }

  const handleSave = async (data: ToolFormData) => {
    const payload = {
      codFerramenta: data.codFerramenta,
      codigoProduto: data.codigoProduto,
      nome: data.nome,
      marca: data.marca,
      valor: data.valor,
      qtdPacote: data.qtdPacote,
      filial: data.filialId ? { idFilial: data.filialId } : null,
    }

    if (!payload.filial) {
      throw new Error("Selecione uma filial para a ferramenta.")
    }

    if (data.codFerramenta) {
      await authorizedFetch(`/api/FERRAMENTA/${data.codFerramenta}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    } else {
      await authorizedFetch("/api/FERRAMENTA", {
        method: "POST",
        body: JSON.stringify(payload),
      })
    }

    await loadData()
  }

  const handleNewTool = () => {
    setSelectedTool(null)
    setIsFormModalOpen(true)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Ferramentas</h1>
            <p className="text-muted-foreground">Gerencie o catálogo de ferramentas da sua loja.</p>
          </div>
          <div>
            <Button onClick={handleNewTool} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nova Ferramenta
            </Button>
          </div>
        </div>

        <ToolsTable tools={tools} isLoading={isLoading} onEdit={handleEdit} onDelete={handleDelete} />

        <ToolFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          tool={selectedTool}
          branches={branches}
          onSave={handleSave}
        />
      </div>
    </DashboardLayout>
  )
}
