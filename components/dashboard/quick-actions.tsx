import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, Wrench, Package, FileText } from "lucide-react"
import Link from "next/link"

const actions = [
  {
    title: "Gerenciar Filiais",
    description: "Visualizar e cadastrar filiais",
    icon: Building2,
    href: "/filiais",
    variant: "default" as const,
  },
  {
    title: "Gerenciar Ferramentas",
    description: "Visualizar e cadastrar ferramentas",
    icon: Wrench,
    href: "/ferramentas",
    variant: "outline" as const,
  },
  {
    title: "Gerenciar Materiais",
    description: "Visualizar e cadastrar materiais",
    icon: Package,
    href: "/materiais",
    variant: "outline" as const,
  },
  {
    title: "Detalhes das Filiais",
    description: "Ver ferramentas e materiais por filial",
    icon: FileText,
    href: "/filiais",
    variant: "outline" as const,
  },
]

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ações Rápidas</CardTitle>
        <CardDescription>Acesso rápido às principais funcionalidades</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3">
          {actions.map((action, index) => (
            <Link key={`${action.title}-${index}`} href={action.href}>
              <Button variant={action.variant} className="w-full justify-start gap-3 h-auto p-4">
                <action.icon className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">{action.title}</div>
                  <div className="text-xs text-muted-foreground">{action.description}</div>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
