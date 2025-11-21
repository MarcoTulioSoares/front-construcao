import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, Package } from "lucide-react"
import type { FerramentaDTO, MaterialConstrucaoDTO } from "@/types/api"

interface RecentActivityProps {
  ferramentas: FerramentaDTO[]
  materiais: MaterialConstrucaoDTO[]
  isLoading?: boolean
}

export function RecentActivity({ ferramentas, materiais, isLoading }: RecentActivityProps) {
  // Combina ferramentas e materiais em uma lista de itens recentes
  const recentItems = [
    ...ferramentas.slice(0, 4).map((f) => ({
      id: `ferramenta-${f.codFerramenta}`,
      type: "ferramenta" as const,
      nome: f.nome,
      filial: f.filial?.nome ?? "Sem filial",
      valor: f.valor,
    })),
    ...materiais.slice(0, 4).map((m) => ({
      id: `material-${m.codMaterial}`,
      type: "material" as const,
      nome: m.nome,
      filial: m.filial?.nome ?? "Sem filial",
      valor: m.valor,
    })),
  ].slice(0, 6)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Itens Recentes</CardTitle>
        <CardDescription>Últimos itens cadastrados no sistema</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[200px]">
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        ) : recentItems.length === 0 ? (
          <div className="flex items-center justify-center h-[200px]">
            <p className="text-muted-foreground">Nenhum item cadastrado</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentItems.map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <Badge
                  variant="secondary"
                  className={`${
                    item.type === "ferramenta"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-orange-100 text-orange-800"
                  } flex items-center gap-1`}
                >
                  {item.type === "ferramenta" ? (
                    <Wrench className="h-3 w-3" />
                  ) : (
                    <Package className="h-3 w-3" />
                  )}
                  {item.type === "ferramenta" ? "Ferramenta" : "Material"}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.nome}</p>
                  <p className="text-xs text-muted-foreground">{item.filial}</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(item.valor)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
