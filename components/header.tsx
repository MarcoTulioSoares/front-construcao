"use client"

import { useEffect, useState } from "react"
import { Search, Bell, User, ChevronDown, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/hooks/use-auth"
import { useAuthorizedFetch } from "@/hooks/use-api"
import type { FilialResumo } from "@/types/api"

export function Header() {
  const { loginName, signOut, token } = useAuth()
  const authorizedFetch = useAuthorizedFetch()
  const [filiais, setFiliais] = useState<FilialResumo[]>([])

  useEffect(() => {
    if (!token) return

    async function loadFiliais() {
      try {
        const data = await authorizedFetch<FilialResumo[]>("/api/FILIAL")
        setFiliais(data)
      } catch {
        // Silently fail - header shouldn't block the app
      }
    }

    void loadFiliais()
  }, [authorizedFetch, token])

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar em todo o sistema..." className="pl-10" />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Branch selector */}
          <Select defaultValue="todas">
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Selecionar filial" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as filiais</SelectItem>
              {filiais.map((filial) => (
                <SelectItem key={filial.idFilial} value={String(filial.idFilial)}>
                  {filial.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="hidden md:block">{loginName ?? "Usuário"}</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  signOut()
                  window.location.href = "/login"
                }}
                className="cursor-pointer"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
