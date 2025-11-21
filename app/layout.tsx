import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import Script from "next/script"
import { Suspense } from "react"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/hooks/use-auth"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "Painel da Loja de Construcao",
  description: "Sistema de gerenciamento para lojas de construcao",
  generator: "v0.app",
}

const FALLBACK_API_BASE_URL = "http://localhost:8090"
const FALLBACK_AUTH_BASE_URL = "http://localhost:8089"

const runtimeEnv = {
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? FALLBACK_API_BASE_URL,
  NEXT_PUBLIC_AUTH_BASE_URL: process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? FALLBACK_AUTH_BASE_URL,
}

const runtimeEnvString = JSON.stringify(runtimeEnv).replace(/</g, "\\u003c")

const runtimeScript = `
  window.__RUNTIME_CONFIG__ = Object.assign(
    {},
    window.__RUNTIME_CONFIG__,
    ${runtimeEnvString}
  );
`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans ${inter.variable} ${GeistMono.variable}`}>
        <Script id="runtime-config" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: runtimeScript }} />
        <AuthProvider>
          <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
        </AuthProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
