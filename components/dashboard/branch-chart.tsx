"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { FerramentaDTO, FilialResumo, MaterialConstrucaoDTO } from "@/types/api"

interface BranchChartProps {
  filiais: FilialResumo[]
  ferramentas: FerramentaDTO[]
  materiais: MaterialConstrucaoDTO[]
  isLoading?: boolean
}

export function BranchChart({ filiais, ferramentas, materiais, isLoading }: BranchChartProps) {
  // Agrupa ferramentas e materiais por filial
  const data = filiais.map((filial) => {
    const ferramentasCount = ferramentas.filter(
      (f) => f.filial?.idFilial === filial.idFilial
    ).length

    const materiaisCount = materiais.filter(
      (m) => m.filial?.idFilial === filial.idFilial
    ).length

    return {
      name: filial.nome,
      ferramentas: ferramentasCount,
      materiais: materiaisCount,
    }
  })

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>Itens por Filial</CardTitle>
        <CardDescription>Comparação de ferramentas e materiais por filial</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex items-center justify-center h-[300px]">
            <p className="text-muted-foreground">Nenhuma filial cadastrada</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="ferramentas" fill="hsl(var(--primary))" name="Ferramentas" />
              <Bar dataKey="materiais" fill="hsl(var(--accent))" name="Materiais" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
