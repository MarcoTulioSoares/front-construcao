"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Building2, Package, Plus, Search, Wrench } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { useAuthorizedFetch } from "@/hooks/use-api"
import { useToast } from "@/hooks/use-toast"
import type { FilialDetalhe } from "@/types/api"

export default function BranchDetailsPage({ params }: { params: { id: string } }) {
  const { toast } = useToast()
  const authorizedFetch = useAuthorizedFetch()

  const [branch, setBranch] = useState<FilialDetalhe | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [toolsSearch, setToolsSearch] = useState("")
  const [materialsSearch, setMaterialsSearch] = useState("")
  const branchId = Number.parseInt(params.id, 10)

  useEffect(() => {
    if (!Number.isFinite(branchId)) {
      return
    }

    setIsLoading(true)
    authorizedFetch<FilialDetalhe>(`/api/FILIAL/${branchId}`)
      .then((data) => setBranch(data ?? null))
      .catch((error) =>
        toast({
          title: "Erro ao carregar filial",
          description: error instanceof Error ? error.message : "Não foi possível carregar os dados da filial.",
          variant: "destructive",
        }),
      )
      .finally(() => setIsLoading(false))
  }, [authorizedFetch, branchId, toast])

  const filteredTools = useMemo(() => {
    return (
      branch?.ferramentas.filter(
        (tool) =>
          tool.nome.toLowerCase().includes(toolsSearch.toLowerCase()) ||
          tool.marca?.toLowerCase().includes(toolsSearch.toLowerCase()),
      ) ?? []
    )
  }, [branch, toolsSearch])

  const filteredMaterials = useMemo(() => {
    return (
      branch?.materiais.filter(
        (material) =>
          material.nome.toLowerCase().includes(materialsSearch.toLowerCase()) ||
          material.cor?.toLowerCase().includes(materialsSearch.toLowerCase()),
      ) ?? []
    )
  }, [branch, materialsSearch])

  const valorTotal = useMemo(() => {
    if (!branch) {
      return 0
    }
    const ferramentasTotal = branch.ferramentas.reduce((total, tool) => total + (tool.valor ?? 0), 0)
    const materiaisTotal = branch.materiais.reduce((total, material) => total + (material.valor ?? 0), 0)
    return ferramentasTotal + materiaisTotal
  }, [branch])

  if (!Number.isFinite(branchId)) {
    return (
      <DashboardLayout>
        <div className="p-6 text-destructive">ID de filial inválido.</div>
      </DashboardLayout>
    )
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-6 text-muted-foreground">Carregando dados da filial...</div>
      </DashboardLayout>
    )
  }

  if (!branch) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <p className="text-muted-foreground mb-4">
            Não encontramos informações para a filial selecionada ou você não possui acesso.
          </p>
          <Button asChild>
            <Link href="/filiais">Voltar para a lista</Link>
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/filiais">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{branch.nome}</h1>
              <p className="text-muted-foreground">ID: {branch.idFilial}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ferramentas</CardTitle>
              <Wrench className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{branch.ferramentas.length}</div>
              <p className="text-xs text-muted-foreground">itens cadastrados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Materiais</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{branch.materiais.length}</div>
              <p className="text-xs text-muted-foreground">itens cadastrados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(valorTotal)}
              </div>
              <p className="text-xs text-muted-foreground">inventário total</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Cadastrar Ferramenta
          </Button>
          <Button variant="outline" className="flex items-center gap-2 bg-transparent">
            <Plus className="h-4 w-4" />
            Cadastrar Material
          </Button>
        </div>

        <Tabs defaultValue="ferramentas" className="space-y-4">
          <TabsList>
            <TabsTrigger value="ferramentas">Ferramentas</TabsTrigger>
            <TabsTrigger value="materiais">Materiais</TabsTrigger>
          </TabsList>

          <TabsContent value="ferramentas" className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar ferramentas..."
                  value={toolsSearch}
                  onChange={(e) => setToolsSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Marca</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Estoque</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTools.map((tool) => (
                    <TableRow key={tool.codFerramenta}>
                      <TableCell className="font-mono text-sm">{tool.codigoProduto}</TableCell>
                      <TableCell className="font-medium">{tool.nome}</TableCell>
                      <TableCell>{tool.marca || "-"}</TableCell>
                      <TableCell>
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(tool.valor)}
                      </TableCell>
                      <TableCell>
                        {tool.qtdPacote !== undefined ? (
                          <Badge variant={tool.qtdPacote < 5 ? "destructive" : "secondary"}>
                            {tool.qtdPacote} unidades
                          </Badge>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="materiais" className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar materiais..."
                  value={materialsSearch}
                  onChange={(e) => setMaterialsSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
