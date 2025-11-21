"use client"

import { useEffect, useState } from "react"
import { Building2, Wrench, Package, DollarSign } from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { BranchChart } from "@/components/dashboard/branch-chart"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { LowStockAlert } from "@/components/dashboard/low-stock-alert"
import { useAuthorizedFetch } from "@/hooks/use-api"
import { useToast } from "@/hooks/use-toast"
import type { FerramentaDTO, FilialResumo, MaterialConstrucaoDTO } from "@/types/api"

export default function HomePage() {
  const authorizedFetch = useAuthorizedFetch()
  const { toast } = useToast()

  const [filiais, setFiliais] = useState<FilialResumo[]>([])
  const [ferramentas, setFerramentas] = useState<FerramentaDTO[]>([])
  const [materiais, setMateriais] = useState<MaterialConstrucaoDTO[]>([])
  const [valorTotal, setValorTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      setIsLoading(true)
      try {
        const [filiaisData, ferramentasData, materiaisData] = await Promise.all([
          authorizedFetch<FilialResumo[]>("/api/FILIAL"),
          authorizedFetch<FerramentaDTO[]>("/api/FERRAMENTA"),
          authorizedFetch<MaterialConstrucaoDTO[]>("/api/MATERIAL-CONSTRUCAO"),
        ])

        setFiliais(filiaisData)
        setFerramentas(ferramentasData)
        setMateriais(materiaisData)

        const totalFerramentas = ferramentasData.reduce((total, tool) => total + (tool.valor ?? 0), 0)
        const totalMateriais = materiaisData.reduce((total, material) => total + (material.valor ?? 0), 0)
        setValorTotal(totalFerramentas + totalMateriais)
      } catch (error) {
        toast({
          title: "Erro ao carregar métricas",
          description: error instanceof Error ? error.message : "Não foi possível atualizar o dashboard.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    void loadStats()
  }, [authorizedFetch, toast])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do sistema da loja de construção.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard
            title="Total de Filiais"
            value={isLoading ? "..." : filiais.length}
            icon={Building2}
            trend={{ value: 0, isPositive: true }}
            description="Filiais ativas"
          />
          <KpiCard
            title="Total de Ferramentas"
            value={isLoading ? "..." : ferramentas.length}
            icon={Wrench}
            trend={{ value: 0, isPositive: true }}
            description="Itens cadastrados"
          />
          <KpiCard
            title="Total de Materiais"
            value={isLoading ? "..." : materiais.length}
            icon={Package}
            trend={{ value: 0, isPositive: true }}
            description="Itens cadastrados"
          />
          <KpiCard
            title="Valor Total"
            value={
              isLoading
                ? "..."
                : new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(valorTotal)
            }
            icon={DollarSign}
            trend={{ value: 0, isPositive: true }}
            description="Inventário combinado"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <BranchChart
            filiais={filiais}
            ferramentas={ferramentas}
            materiais={materiais}
            isLoading={isLoading}
          />
          <QuickActions />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity
            ferramentas={ferramentas}
            materiais={materiais}
            isLoading={isLoading}
          />
          <LowStockAlert
            ferramentas={ferramentas}
            materiais={materiais}
            isLoading={isLoading}
          />
        </div>
      </div>
    </DashboardLayout>
  )
}
