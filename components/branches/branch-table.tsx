"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreHorizontal, Eye, Edit, Trash2, Building2, Power } from "lucide-react"

export interface BranchRow {
  idFilial: number
  nome: string
  login?: string
  ativo?: boolean
  ferramentas: number
  materiais: number
  valorTotal: number
}

interface BranchTableProps {
  branches: BranchRow[]
  isLoading?: boolean
  onEdit: (branch: BranchRow) => void
  onDelete: (branch: BranchRow) => void
  onToggleStatus?: (branch: BranchRow) => void
}

export function BranchTable({ branches, isLoading = false, onEdit, onDelete, onToggleStatus }: BranchTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterTools, setFilterTools] = useState("")
  const [filterMaterials, setFilterMaterials] = useState("")

  const filteredBranches = useMemo(() => {
    return branches.filter((branch) => {
      const matchesSearch = branch.nome.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesTools = filterTools === "" || branch.ferramentas >= Number.parseInt(filterTools)
      const matchesMaterials = filterMaterials === "" || branch.materiais >= Number.parseInt(filterMaterials)
      return matchesSearch && matchesTools && matchesMaterials
    })
  }, [branches, searchTerm, filterTools, filterMaterials])

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome da filial..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Input
          placeholder="Min. ferramentas"
          type="number"
          value={filterTools}
          onChange={(e) => setFilterTools(e.target.value)}
          className="w-40"
        />
        <Input
          placeholder="Min. materiais"
          type="number"
          value={filterMaterials}
          onChange={(e) => setFilterMaterials(e.target.value)}
          className="w-40"
        />
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Filial</TableHead>
              <TableHead>Ferramentas</TableHead>
              <TableHead>Materiais</TableHead>
              <TableHead>Valor Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[70px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBranches.map((branch) => (
              <TableRow key={branch.idFilial}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Building2 className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{branch.nome}</div>
                      <div className="text-sm text-muted-foreground">ID: {branch.idFilial}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{branch.ferramentas}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{branch.materiais}</Badge>
                </TableCell>
                <TableCell>
                  <span className="font-medium">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(branch.valorTotal)}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={branch.ativo ? "default" : "secondary"}>{branch.ativo ? "Ativa" : "Inativa"}</Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/filiais/${branch.idFilial}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Ver detalhes
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault()
                          onEdit(branch)
                        }}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      {onToggleStatus && (
                        <DropdownMenuItem
                          onSelect={(event) => {
                            event.preventDefault()
                            onToggleStatus(branch)
                          }}
                        >
                          <Power className="h-4 w-4 mr-2" />
                          {branch.ativo ? "Inativar" : "Ativar"}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault()
                          onDelete(branch)
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {isLoading && (
        <div className="text-center py-8 text-muted-foreground">Carregando filiais, por favor aguarde...</div>
      )}

      {!isLoading && filteredBranches.length === 0 && (
        <div className="text-center py-8">
          <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Nenhuma filial encontrada</h3>
          <p className="text-muted-foreground">Tente ajustar os filtros ou criar uma nova filial.</p>
        </div>
      )}
    </div>
  )
}
