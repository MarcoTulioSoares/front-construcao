"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MoreHorizontal, Edit, Trash2, Package } from "lucide-react"
import type { MaterialConstrucaoDTO } from "@/types/api"

interface MaterialsTableProps {
  materials: MaterialConstrucaoDTO[]
  isLoading?: boolean
  onEdit: (material: MaterialConstrucaoDTO) => void
  onDelete: (material: MaterialConstrucaoDTO) => void
}

export function MaterialsTable({ materials, isLoading = false, onEdit, onDelete }: MaterialsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [colorFilter, setColorFilter] = useState("all")
  const [branchFilter, setBranchFilter] = useState("all")

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const matchesSearch =
        material.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.codigoProduto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.materiaPrima?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesColor = colorFilter === "all" || material.cor === colorFilter
      const matchesBranch = branchFilter === "all" || material.filial?.nome === branchFilter

      return matchesSearch && matchesColor && matchesBranch
    })
  }, [materials, searchTerm, colorFilter, branchFilter])

  const uniqueColors = useMemo(
    () => Array.from(new Set(materials.map((material) => material.cor).filter(Boolean))) as string[],
    [materials],
  )
  const uniqueBranches = useMemo(
    () => Array.from(new Set(materials.map((material) => material.filial?.nome).filter(Boolean))) as string[],
    [materials],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, código ou matéria-prima..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={colorFilter} onValueChange={setColorFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por cor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as cores</SelectItem>
            {uniqueColors.map((color) => (
              <SelectItem key={color} value={color}>
                {color}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={branchFilter} onValueChange={setBranchFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por filial" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as filiais</SelectItem>
            {uniqueBranches.map((branch) => (
              <SelectItem key={branch} value={branch}>
                {branch}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Cor</TableHead>
              <TableHead>Matéria-prima</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Filial</TableHead>
              <TableHead className="w-[70px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMaterials.map((material) => (
              <TableRow key={material.codMaterial}>
                <TableCell className="font-mono text-sm">{material.codigoProduto}</TableCell>
                <TableCell className="font-medium">{material.nome}</TableCell>
                <TableCell>{material.cor ? <Badge variant="outline">{material.cor}</Badge> : "-"}</TableCell>
                <TableCell>{material.materiaPrima ?? "-"}</TableCell>
                <TableCell>
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(material.valor)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{material.filial?.nome ?? "-"}</Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault()
                          onEdit(material)
                        }}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault()
                          onDelete(material)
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

      {isLoading && <div className="text-center py-8 text-muted-foreground">Carregando materiais...</div>}

      {!isLoading && filteredMaterials.length === 0 && (
        <div className="text-center py-8">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Nenhum material encontrado</h3>
          <p className="text-muted-foreground">Tente ajustar os filtros ou cadastre um novo material.</p>
        </div>
      )}
    </div>
  )
}
