"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { RegisterDialog, type RegisterFormData } from "@/components/auth/register-dialog"
import { registerUserRequest } from "@/lib/api"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const { signIn, isAuthenticated } = useAuth()
  const [formData, setFormData] = useState({ login: "", senha: "" })
  const [isLoading, setIsLoading] = useState(false)
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    try {
      await signIn({ login: formData.login, senha: formData.senha })
      const redirectTo = searchParams?.get("redirect") ?? "/"
      router.replace(redirectTo)
    } catch (error) {
      toast({
        title: "Falha ao autenticar",
        description: error instanceof Error ? error.message : "Verifique as credenciais e tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/")
    }
  }, [isAuthenticated, router])

  const handleRegister = useCallback(
    async (data: RegisterFormData) => {
      await registerUserRequest({
        nome: data.nome,
        login: data.login,
        senha: data.senha,
        ativo: true,
      })

      setFormData({ login: data.login, senha: data.senha })
      await signIn({ login: data.login, senha: data.senha })
      const redirectTo = searchParams?.get("redirect") ?? "/"
      router.replace(redirectTo)
    },
    [router, searchParams, signIn],
  )

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="text-left">
              <CardTitle className="text-2xl">Painel da Loja</CardTitle>
              <CardDescription>Faça login para acessar o dashboard</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="login">Login</Label>
              <Input
                id="login"
                value={formData.login}
                onChange={(event) => setFormData({ ...formData, login: event.target.value })}
                placeholder="usuário"
                required
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                value={formData.senha}
                onChange={(event) => setFormData({ ...formData, senha: event.target.value })}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Ainda não tem acesso?{" "}
              <button
                type="button"
                className="text-primary font-medium hover:underline"
                onClick={() => setIsRegisterOpen(true)}
              >
                Criar usuário
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
      <RegisterDialog isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} onRegister={handleRegister} />
    </div>
  )
}
