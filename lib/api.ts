import type { CreateUserRequest, FilialDetalhe, LoginRequest, LoginResponse } from "@/types/api"

const FALLBACK_API_BASE_URL = "http://localhost:8090"
const FALLBACK_AUTH_BASE_URL = "http://localhost:8089"
type RuntimeEnvKey = "NEXT_PUBLIC_API_BASE_URL" | "NEXT_PUBLIC_AUTH_BASE_URL"

const isProduction = process.env.NODE_ENV === "production"

const readRuntimeConfig = (key: RuntimeEnvKey): string | undefined => {
  if (typeof window === "undefined") {
    return undefined
  }
  return window.__RUNTIME_CONFIG__?.[key]
}

const resolveEnvVar = (key: RuntimeEnvKey, fallback: string, envValue: string | undefined): string => {
  const runtimeValue = readRuntimeConfig(key)
  if (!runtimeValue && !envValue && isProduction) {
    console.warn(`Variavel de ambiente ${key} nao definida em producao. Usando ${fallback}.`)
  }
  return runtimeValue ?? envValue ?? fallback
}

export const API_BASE_URL = resolveEnvVar(
  "NEXT_PUBLIC_API_BASE_URL",
  FALLBACK_API_BASE_URL,
  process.env.NEXT_PUBLIC_API_BASE_URL,
)
export const AUTH_BASE_URL = resolveEnvVar(
  "NEXT_PUBLIC_AUTH_BASE_URL",
  FALLBACK_AUTH_BASE_URL,
  process.env.NEXT_PUBLIC_AUTH_BASE_URL,
)

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }

  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(text)
  }
}

export async function loginRequest(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await fetch(`${AUTH_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    let message = "NÃ£o foi possÃ­vel autenticar"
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

  return parseResponse<LoginResponse>(response)
}

export async function registerUserRequest(payload: CreateUserRequest): Promise<FilialDetalhe | undefined> {
  const response = await fetch(`${API_BASE_URL}/api/FILIAL`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nome: payload.nome,
      login: payload.login,
      senha: payload.senha,
      ativo: payload.ativo ?? true,
    }),
  })

  if (!response.ok) {
    let message = "NÃ£o foi possÃ­vel criar o usuÃ¡rio"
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

  return parseResponse<FilialDetalhe | undefined>(response)
}

