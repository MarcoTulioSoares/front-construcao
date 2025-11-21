"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MoreHorizontal, Edit, Trash2, Wrench, ArrowUpDown } from "lucide-react"
import type { FerramentaDTO } from "@/types/api"

interface ToolsTableProps {
  tools: FerramentaDTO[]
  isLoading?: boolean
  onEdit: (tool: FerramentaDTO) => void
  onDelete: (tool: FerramentaDTO) => void
}

export function ToolsTable({ tools, isLoading = false, onEdit, onDelete }: ToolsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [brandFilter, setBrandFilter] = useState("all")
  const [branchFilter, setBranchFilter] = useState("all")
  const [sortBy, setSortBy] = useState<"valor" | "nome">("nome")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")

  const filteredAndSortedTools = useMemo(() => {
    const filtered = tools.filter((tool) => {
      const matchesSearch =
        tool.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.codigoProduto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.marca?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesBrand = brandFilter === "all" || tool.marca === brandFilter
      const matchesBranch = branchFilter === "all" || tool.filial?.nome === branchFilter

      return matchesSearch && matchesBrand && matchesBranch
    })

    return filtered.sort((a, b) => {
      let aValue: string | number
      let bValue: string | number

      if (sortBy === "valor") {
        aValue = a.valor
        bValue = b.valor
      } else {
        aValue = a.nome.toLowerCase()
        bValue = b.nome.toLowerCase()
      }

      if (sortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      }
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    })
  }, [tools, searchTerm, brandFilter, branchFilter, sortBy, sortOrder])

  const uniqueBrands = useMemo(
    () => Array.from(new Set(tools.map((tool) => tool.marca).filter(Boolean))) as string[],
    [tools],
  )
  const uniqueBranches = useMemo(
    () => Array.from(new Set(tools.map((tool) => tool.filial?.nome).filter(Boolean))) as string[],
    [tools],
  )

  const handleSort = (column: "valor" | "nome") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(column)
      setSortOrder("asc")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={brandFilter} onValueChange={setBrandFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por marca" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as marcas</SelectItem>
            {uniqueBrands.map((brand) => (
              <SelectItem key={brand} value={brand}>
                {brand}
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
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("nome")}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  Nome
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Marca</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("valor")}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  Valor
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead>Filial</TableHead>
              <TableHead className="w-[70px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedTools.map((tool) => (
              <TableRow key={tool.codFerramenta}>
                <TableCell className="font-mono text-sm">{tool.codigoProduto}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Wrench className="h-4 w-4 text-primary" />
                    </div>
                    <span className="font-medium">{tool.nome}</span>
                  </div>
                </TableCell>
                <TableCell>{tool.marca || "-"}</TableCell>
                <TableCell>
                  <span className="font-medium">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(tool.valor)}
                  </span>
                </TableCell>
                <TableCell>
                  {tool.qtdPacote !== undefined ? (
                    <Badge variant={tool.qtdPacote < 5 ? "destructive" : "secondary"}>{tool.qtdPacote} unidades</Badge>
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{tool.filial?.nome ?? "-"}</Badge>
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
                          onEdit(tool)
                        }}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(event) => {
                          event.preventDefault()
                          onDelete(tool)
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

      {isLoading && <div className="text-center py-8 text-muted-foreground">Carregando ferramentas...</div>}

      {!isLoading && filteredAndSortedTools.length === 0 && (
        <div className="text-center py-8">
          <Wrench className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Nenhuma ferramenta encontrada</h3>
          <p className="text-muted-foreground">Tente ajustar os filtros ou cadastrar uma nova ferramenta.</p>
        </div>
      )}
    </div>
  )
}
