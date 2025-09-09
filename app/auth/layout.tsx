import type React from "react"
import { AuthProvider } from "@/contexts/AuthContext"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </AuthProvider>
  )
}
