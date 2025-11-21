import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package, Wrench } from "lucide-react"
import type { FerramentaDTO, MaterialConstrucaoDTO } from "@/types/api"
import Link from "next/link"

interface LowStockAlertProps {
  ferramentas: FerramentaDTO[]
  materiais: MaterialConstrucaoDTO[]
  isLoading?: boolean
}

export function LowStockAlert({ ferramentas, materiais, isLoading }: LowStockAlertProps) {
  // Identifica itens sem filial associada (precisam de atenção)
  const itemsSemFilial = [
    ...ferramentas
      .filter((f) => !f.filial)
      .map((f) => ({
        id: `ferramenta-${f.codFerramenta}`,
        type: "ferramenta" as const,
        nome: f.nome,
        valor: f.valor,
      })),
    ...materiais
      .filter((m) => !m.filial)
      .map((m) => ({
        id: `material-${m.codMaterial}`,
        type: "material" as const,
        nome: m.nome,
        valor: m.valor,
      })),
  ].slice(0, 5)

  // Se não houver itens sem filial, mostra os de menor valor
  const itensParaExibir = itemsSemFilial.length > 0
    ? itemsSemFilial
    : [
        ...ferramentas.map((f) => ({
          id: `ferramenta-${f.codFerramenta}`,
          type: "ferramenta" as const,
          nome: f.nome,
          valor: f.valor,
          filial: f.filial?.nome,
        })),
        ...materiais.map((m) => ({
          id: `material-${m.codMaterial}`,
          type: "material" as const,
          nome: m.nome,
          valor: m.valor,
          filial: m.filial?.nome,
        })),
      ]
      .sort((a, b) => a.valor - b.valor)
      .slice(0, 5)

  const titulo = itemsSemFilial.length > 0 ? "Itens sem Filial" : "Menor Valor"
  const descricao = itemsSemFilial.length > 0
    ? "Itens que precisam ser associados a uma filial"
    : "Itens com menor valor no sistema"

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          {titulo}
        </CardTitle>
        <CardDescription>{descricao}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[200px]">
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        ) : itensParaExibir.length === 0 ? (
          <div className="flex items-center justify-center h-[200px]">
            <p className="text-muted-foreground">Nenhum item para exibir</p>
          </div>
        ) : (
          <div className="space-y-3">
            {itensParaExibir.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  {item.type === "ferramenta" ? (
                    <Wrench className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Package className="h-4 w-4 text-muted-foreground" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground truncate max-w-[150px]">{item.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.type === "ferramenta" ? "Ferramenta" : "Material"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={itemsSemFilial.length > 0 ? "destructive" : "secondary"} className="text-xs">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(item.valor)}
                  </Badge>
                </div>
              </div>
            ))}
            <Link href={itemsSemFilial.length > 0 ? "/ferramentas" : "/materiais"}>
              <button className="w-full mt-3 text-sm text-muted-foreground hover:text-foreground transition-colors">
                Ver todos os itens →
              </button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
