'use client'

import { useCallback } from "react"
import { API_BASE_URL } from "@/lib/api"
import { useAuth } from "@/hooks/use-auth"

type AuthorizedFetch = <T>(path: string, options?: RequestInit) => Promise<T>

export function useAuthorizedFetch(): AuthorizedFetch {
  const { token, signOut } = useAuth()

  return useCallback(
    async <T,>(path: string, options: RequestInit = {}) => {
      if (!token) {
        window.location.href = "/login"
        throw new Error("Sessão expirada. Redirecionando para login...")
      }

      const headers = new Headers(options.headers ?? undefined)
      if (!headers.has("Content-Type") && options.body) {
        headers.set("Content-Type", "application/json")
      }
      headers.set("Authorization", `Bearer ${token}`)

      const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
      })

      if (response.status === 401) {
        signOut()
        window.location.href = "/login"
        throw new Error("Sessão expirada. Redirecionando para login...")
      }

      if (!response.ok) {
        let message = "Erro ao comunicar com a API"
        try {
          const body = await response.json()
          message = body.message ?? message
        } catch {
          const text = await response.text()
          if (text) {
            message = text
          }
        }
        throw new Error(message)
      }

      if (response.status === 204) {
        return undefined as T
      }

      const text = await response.text()
      return text ? (JSON.parse(text) as T) : (undefined as T)
    },
    [token, signOut],
  )
}
