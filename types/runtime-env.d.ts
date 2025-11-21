export {}

declare global {
  interface RuntimeEnvConfig {
    NEXT_PUBLIC_API_BASE_URL?: string
    NEXT_PUBLIC_AUTH_BASE_URL?: string
  }

  interface Window {
    __RUNTIME_CONFIG__?: RuntimeEnvConfig
  }

  var __RUNTIME_CONFIG__?: RuntimeEnvConfig
}

