'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { LoginRequest } from "@/types/api"
import { loginRequest } from "@/lib/api"

interface AuthContextValue {
  token: string | null
  loginName: string | null
  expiresAt: string | null
  isAuthenticated: boolean
  isLoading: boolean
  signIn: (credentials: LoginRequest) => Promise<void>
  signOut: () => void
}

const STORAGE_KEY = "store-management-dashboard/auth"

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [loginName, setLoginName] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as {
          token?: string
          login?: string
          expiresAt?: string
        }
        if (parsed.token) {
          setToken(parsed.token)
          setLoginName(parsed.login ?? null)
          setExpiresAt(parsed.expiresAt ?? null)
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsLoading(false)
  }, [])

  const persist = useCallback((payload: { token: string; login: string; expiresAt?: string | null }) => {
    if (typeof window === "undefined") {
      return
    }
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: payload.token,
        login: payload.login,
        expiresAt: payload.expiresAt,
      }),
    )
  }, [])

  const clearStorage = useCallback(() => {
    if (typeof window === "undefined") {
      return
    }
    window.localStorage.removeItem(STORAGE_KEY)
  }, [])

  const signIn = useCallback(
    async (credentials: LoginRequest) => {
      const data = await loginRequest(credentials)
      setToken(data.token)
      setLoginName(credentials.login)
      setExpiresAt(data.expiraEm ?? null)
      persist({ token: data.token, login: credentials.login, expiresAt: data.expiraEm })
    },
    [persist],
  )

  const signOut = useCallback(() => {
    setToken(null)
    setLoginName(null)
    setExpiresAt(null)
    clearStorage()
  }, [clearStorage])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      loginName,
      expiresAt,
      isAuthenticated: Boolean(token),
      isLoading,
      signIn,
      signOut,
    }),
    [token, loginName, expiresAt, isLoading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro do AuthProvider")
  }
  return context
}
