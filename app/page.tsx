"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wallet, Users, Calculator, CheckCircle } from "lucide-react"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
            Welcome to <span className="text-primary">Khaata</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 text-pretty max-w-2xl mx-auto">
            Share expenses with your PG mates easily and fairly. Track, split, and settle expenses with complete
            transparency.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => router.push("/auth/signup")} className="text-lg px-8 py-3">
              Get Started
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => router.push("/auth/signin")}
              className="text-lg px-8 py-3"
            >
              Sign In
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center">
            <CardHeader>
              <Wallet className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Easy Expense Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Add expenses quickly and categorize them for better organization</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Group Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Create groups with your PG mates and manage expenses together</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Calculator className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Smart Splitting</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Split expenses equally or customize amounts for each member</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Easy Settlement</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Track who owes what and settle expenses with one tap</CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
