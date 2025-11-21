"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { BranchTable, type BranchRow } from "@/components/branches/branch-table"
import { BranchFormModal, type BranchFormData } from "@/components/branches/branch-form-modal"
import { DeleteBranchModal } from "@/components/branches/delete-branch-modal"
import { useAuthorizedFetch } from "@/hooks/use-api"
import { useToast } from "@/hooks/use-toast"
import type { FerramentaDTO, FilialResumo, MaterialConstrucaoDTO } from "@/types/api"

export default function BranchesPage() {
  const authorizedFetch = useAuthorizedFetch()
  const { toast } = useToast()

  const [branches, setBranches] = useState<BranchRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<BranchRow | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [filiais, ferramentas, materiais] = await Promise.all([
        authorizedFetch<FilialResumo[]>("/api/FILIAL"),
        authorizedFetch<FerramentaDTO[]>("/api/FERRAMENTA"),
        authorizedFetch<MaterialConstrucaoDTO[]>("/api/MATERIAL-CONSTRUCAO"),
      ])

      const mapped = filiais.map<BranchRow>((filial) => {
        const branchTools = ferramentas.filter((tool) => tool.filial?.idFilial === filial.idFilial)
        const branchMaterials = materiais.filter((material) => material.filial?.idFilial === filial.idFilial)
        const valorTotalFerramentas = branchTools.reduce((total, tool) => total + (tool.valor ?? 0), 0)
        const valorTotalMateriais = branchMaterials.reduce((total, material) => total + (material.valor ?? 0), 0)

        return {
          idFilial: filial.idFilial,
          nome: filial.nome,
          login: filial.login,
          ativo: filial.ativo,
          ferramentas: branchTools.length,
          materiais: branchMaterials.length,
          valorTotal: valorTotalFerramentas + valorTotalMateriais,
        }
      })

      setBranches(mapped)
    } catch (error) {
      toast({
        title: "Erro ao carregar filiais",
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

  const handleEdit = (branch: BranchRow) => {
    setSelectedBranch(branch)
    setIsFormModalOpen(true)
  }

  const handleDelete = (branch: BranchRow) => {
    setSelectedBranch(branch)
    setIsDeleteModalOpen(true)
  }

  const handleSave = async (data: BranchFormData) => {
    const payload = {
      idFilial: data.idFilial,
      nome: data.nome,
      login: data.login,
      senha: data.senha?.trim() ? data.senha : undefined,
      ativo: data.ativo,
    }

    if (data.idFilial) {
      await authorizedFetch(`/api/FILIAL/${data.idFilial}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })
    } else {
      await authorizedFetch("/api/FILIAL", {
        method: "POST",
        body: JSON.stringify(payload),
      })
    }

    await loadData()
  }

  const handleDeleteConfirm = async (branchId: number) => {
    await authorizedFetch(`/api/FILIAL/${branchId}`, { method: "DELETE" })
    setSelectedBranch(null)
    await loadData()
  }

  const handleToggleStatus = async (branch: BranchRow) => {
    try {
      const payload = {
        idFilial: branch.idFilial,
        nome: branch.nome,
        login: branch.login,
        ativo: !branch.ativo,
      }

      await authorizedFetch(`/api/FILIAL/${branch.idFilial}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      })

      toast({
        title: branch.ativo ? "Filial inativada" : "Filial ativada",
        description: `A filial "${branch.nome}" foi ${branch.ativo ? "inativada" : "ativada"} com sucesso.`,
      })

      await loadData()
    } catch (error) {
      toast({
        title: "Erro ao alterar status",
        description: error instanceof Error ? error.message : "Não foi possível alterar o status da filial.",
        variant: "destructive",
      })
    }
  }

  const branchForForm = useMemo<BranchFormData | null>(() => {
    if (!selectedBranch) {
      return null
    }

    return {
      idFilial: selectedBranch.idFilial,
      nome: selectedBranch.nome,
      login: selectedBranch.login ?? "",
      ativo: selectedBranch.ativo ?? true,
    }
  }, [selectedBranch])

  const handleNewBranch = () => {
    setSelectedBranch(null)
    setIsFormModalOpen(true)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Filiais</h1>
            <p className="text-muted-foreground">Gerencie as filiais em um só lugar.</p>
          </div>
          <Button onClick={handleNewBranch} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Nova Filial
          </Button>
        </div>

        <BranchTable
          branches={branches}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
        />

        <BranchFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          branch={branchForForm}
          onSave={handleSave}
        />

        <DeleteBranchModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          branch={selectedBranch}
          onDelete={handleDeleteConfirm}
        />
      </div>
    </DashboardLayout>
  )
}
