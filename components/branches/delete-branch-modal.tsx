"use client"

import { useState } from "react"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import type { BranchRow } from "@/components/branches/branch-table"

interface DeleteBranchModalProps {
  isOpen: boolean
  onClose: () => void
  branch: BranchRow | null
  onDelete: (branchId: number) => Promise<void>
}

export function DeleteBranchModal({ isOpen, onClose, branch, onDelete }: DeleteBranchModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  if (!branch) {
    return null
  }

  const handleDelete = async () => {
    setIsLoading(true)
    try {
      await onDelete(branch.idFilial)
      toast({
        title: "Filial excluída",
        description: `A filial "${branch.nome}" foi removida com sucesso.`,
      })
      onClose()
    } catch (error) {
      toast({
        title: "Erro ao excluir",
        description:
          error instanceof Error ? error.message : "Não foi possível excluir a filial. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Confirmar Exclusão
          </DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita. Todos os dados relacionados a esta filial serão removidos.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium text-foreground mb-2">Filial a ser excluída</h4>
            <p className="text-sm text-muted-foreground mb-1">
              <strong>Nome:</strong> {branch.nome}
            </p>
            <p className="text-sm text-muted-foreground mb-1">
              <strong>ID:</strong> {branch.idFilial}
            </p>
            <p className="text-sm text-muted-foreground mb-1">
              <strong>Ferramentas:</strong> {branch.ferramentas}
            </p>
            <p className="text-sm text-muted-foreground">
              <strong>Materiais:</strong> {branch.materiais}
            </p>
          </div>
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">
              <strong>Atenção:</strong> A exclusão removerá {branch.ferramentas} ferramentas e {branch.materiais} materiais
              associados à filial.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
            {isLoading ? "Excluindo..." : "Excluir Filial"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
