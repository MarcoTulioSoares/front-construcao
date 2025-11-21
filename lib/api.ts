import type { CreateUserRequest, FilialDetalhe, LoginRequest, LoginResponse } from "@/types/api"

// Em produção, estas variáveis DEVEM ser definidas
// Em desenvolvimento local, use os valores padrão de localhost
const getEnvVar = (name: string, defaultValue: string): string => {
  const value = process.env[name]
  if (!value && process.env.NODE_ENV === "production") {
    console.warn(`Variável de ambiente ${name} não definida em produção`)
  }
  return value ?? defaultValue
}

export const API_BASE_URL = getEnvVar("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8090")
export const AUTH_BASE_URL = getEnvVar("NEXT_PUBLIC_AUTH_BASE_URL", "http://localhost:8089")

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
    let message = "Não foi possível autenticar"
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
    let message = "Não foi possível criar o usuário"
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
