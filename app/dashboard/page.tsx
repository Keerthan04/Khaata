"use client"
import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { GroupCard } from "@/components/GroupCard"
import { CreateGroupDialog } from "@/components/CreateGroupDialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/AuthContext"
import { getUserGroups } from "@/lib/groups"
import { signOut } from "@/lib/auth"
import type { Group } from "@/lib/groups"
import { LogOut, Users, Wallet } from "lucide-react"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const { user, profile } = useAuth()
  const router = useRouter()

  const fetchGroups = async () => {
    if (!user) return

    try {
      setLoading(true)
      const userGroups = await getUserGroups(user.uid)
      setGroups(userGroups)
    } catch (error) {
      console.error("Error fetching groups:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [user])

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push("/")
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  const handleGroupCreated = () => {
    fetchGroups()
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-primary">Khaata</h1>
                <p className="text-sm text-muted-foreground">Welcome back, {profile?.name || "User"}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Your Groups</h2>
            <p className="text-muted-foreground">Manage expenses with your PG mates</p>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-5 bg-muted rounded w-3/4"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                      <div className="h-4 bg-muted rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : groups.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groups.map((group) => (
                <GroupCard key={group.id} group={group} />
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardHeader>
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <Users className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle>No Groups Yet</CardTitle>
                <CardDescription>Create your first group to start sharing expenses with your PG mates</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Groups help you organize and track shared expenses like groceries, utilities, and more.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 mt-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Groups</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{groups.length}</div>
                <p className="text-xs text-muted-foreground">Active expense groups</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">Get started with expense tracking</p>
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">• Create groups with your PG mates</p>
                  <p className="text-xs text-muted-foreground">• Add and split expenses easily</p>
                  <p className="text-xs text-muted-foreground">• Track who owes what</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Floating Action Button */}
        <CreateGroupDialog onGroupCreated={handleGroupCreated} />
      </div>
    </ProtectedRoute>
  )
}
