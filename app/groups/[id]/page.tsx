"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { ExpenseCard } from "@/components/ExpenseCard"
import { AddExpenseDialog } from "@/components/AddExpenseDialog"
import { SettlementSummary } from "@/components/SettlementSummary"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"
import { getGroupById } from "@/lib/groups"
import { getActiveExpenses, getCompletedExpenses } from "@/lib/expenses"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Group, Expense } from "@/lib/groups"
import type { UserProfile } from "@/lib/auth";
import { ArrowLeft, Users, DollarSign, Receipt, Calculator } from "lucide-react"

export default function GroupPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const groupId = params.id as string

  const [group, setGroup] = useState<Group | null>(null)
  const [activeExpenses, setActiveExpenses] = useState<Expense[]>([])
  const [completedExpenses, setCompletedExpenses] = useState<Expense[]>([])
  const [memberNames, setMemberNames] = useState<Record<string, string>>({})
  const [memberProfiles, setMemberProfiles] = useState<
    Record<string, UserProfile>
  >({});
  const [loading, setLoading] = useState(true)

  const fetchGroupData = async () => {
    if (!groupId) return

    try {
      setLoading(true)

      // Fetch group details
      const groupData = await getGroupById(groupId)
      if (!groupData) {
        router.push("/dashboard")
        return
      }

      setGroup(groupData)

      // Fetch member names
      // const names: Record<string, string> = {}
      // for (const memberId of groupData.members) {
      //   try {
      //     const userDoc = await getDoc(doc(db, "users", memberId))
      //     if (userDoc.exists()) {
      //       names[memberId] = userDoc.data().name
      //     }
      //   } catch (error) {
      //     console.error("Error fetching member name:", error)
      //     names[memberId] = "Unknown"
      //   }
      // }
      // setMemberNames(names)
      const names: Record<string, string> = {};
      const profiles: Record<string, UserProfile> = {};
      for (const memberId of groupData.members) {
        try {
          const userDoc = await getDoc(doc(db, "users", memberId));
          if (userDoc.exists()) {
            const userData = userDoc.data() as UserProfile;
            names[memberId] = userData.name;
            profiles[memberId] = userData;
          }
        } catch (error) {
          console.error("Error fetching member data:", error);
          names[memberId] = "Unknown";
        }
      }
      setMemberNames(names);
      setMemberProfiles(profiles);

      // Fetch expenses
      const [active, completed] = await Promise.all([getActiveExpenses(groupId), getCompletedExpenses(groupId)])

      setActiveExpenses(active)
      setCompletedExpenses(completed)
    } catch (error) {
      console.error("Error fetching group data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroupData()
  }, [groupId])

  const handleExpenseUpdated = () => {
    fetchGroupData()
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </ProtectedRoute>
    )
  }

  if (!group) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <Card className="text-center p-6">
            <CardHeader>
              <CardTitle>Group Not Found</CardTitle>
              <CardDescription>
                The group you're looking for doesn't exist or you don't have access to it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
            </CardContent>
          </Card>
        </div>
      </ProtectedRoute>
    )
  }

  const totalActiveAmount = activeExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const totalCompletedAmount = completedExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-balance">{group.name}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{group.members.length} members</span>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="container mx-auto px-4 py-6">
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Expenses
                </CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{totalActiveAmount.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {activeExpenses.length} pending expenses
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{totalCompletedAmount.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {completedExpenses.length} settled expenses
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{group.members.length}</div>
                <p className="text-xs text-muted-foreground">
                  Group participants
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Tabs */}
          <Tabs defaultValue="active" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="active">
                Active ({activeExpenses.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({completedExpenses.length})
              </TabsTrigger>
              <TabsTrigger value="settlements">
                <Calculator className="h-4 w-4 mr-1" />
                Settlements
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="space-y-4">
              {activeExpenses.length > 0 ? (
                <div className="space-y-4">
                  {activeExpenses.map((expense) => (
                    <ExpenseCard
                      key={expense.id}
                      expense={expense}
                      memberNames={memberNames}
                      onExpenseUpdated={handleExpenseUpdated}
                      memberProfiles={memberProfiles}
                    />
                  ))}
                </div>
              ) : (
                <Card className="text-center py-12">
                  <CardHeader>
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                      <Receipt className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <CardTitle>No Active Expenses</CardTitle>
                    <CardDescription>
                      Add your first expense to start tracking shared costs
                    </CardDescription>
                  </CardHeader>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              {completedExpenses.length > 0 ? (
                <div className="space-y-4">
                  {completedExpenses.map((expense) => (
                    <ExpenseCard
                      key={expense.id}
                      expense={expense}
                      memberNames={memberNames}
                      onExpenseUpdated={handleExpenseUpdated}
                      memberProfiles={memberProfiles}
                    />
                  ))}
                </div>
              ) : (
                <Card className="text-center py-12">
                  <CardHeader>
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                      <DollarSign className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <CardTitle>No Completed Expenses</CardTitle>
                    <CardDescription>
                      Completed expenses will appear here once all members have
                      paid
                    </CardDescription>
                  </CardHeader>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="settlements" className="space-y-4">
              <SettlementSummary groupId={groupId} memberNames={memberNames} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Floating Action Button */}
        {group && (
          <AddExpenseDialog
            group={group}
            memberNames={memberNames}
            onExpenseAdded={handleExpenseUpdated}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
