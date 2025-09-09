"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/contexts/AuthContext"
import { calculateGroupBalances, calculateOptimalSettlements, getUserPendingSettlements } from "@/lib/settlements"
import type { UserBalance, Settlement } from "@/lib/settlements"
import { TrendingUp, TrendingDown, Users, ArrowRight } from "lucide-react"

interface SettlementSummaryProps {
  groupId: string
  memberNames: Record<string, string>
}

export const SettlementSummary: React.FC<SettlementSummaryProps> = ({ groupId, memberNames }) => {
  const [balances, setBalances] = useState<UserBalance[]>([])
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    const fetchSettlementData = async () => {
      try {
        setLoading(true)
        const groupBalances = await calculateGroupBalances(groupId, memberNames)
        const optimalSettlements = calculateOptimalSettlements(groupBalances)

        setBalances(groupBalances)
        setSettlements(optimalSettlements)
      } catch (error) {
        console.error("Error fetching settlement data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (Object.keys(memberNames).length > 0) {
      fetchSettlementData()
    }
  }, [groupId, memberNames])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Settlement Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const userPendingSettlements = user
    ? getUserPendingSettlements(settlements, user.uid, memberNames)
    : { userOwes: [], userIsOwed: [] }
  const totalSettlements = settlements.reduce((sum, s) => sum + s.amount, 0)

  return (
    <div className="space-y-4">
      {/* Overall Settlement Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Settlement Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {settlements.length === 0 ? (
            <div className="text-center py-4">
              <Badge variant="secondary" className="mb-2">
                All Settled
              </Badge>
              <p className="text-sm text-muted-foreground">No pending settlements in this group</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total to be settled:</span>
                <span className="font-semibold">₹{totalSettlements.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Number of transactions:</span>
                <span className="font-semibold">{settlements.length}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* User's Personal Settlement Status */}
      {user && (userPendingSettlements.userOwes.length > 0 || userPendingSettlements.userIsOwed.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Settlements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {userPendingSettlements.userOwes.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-red-600">
                  <TrendingDown className="h-4 w-4" />
                  You owe:
                </div>
                {userPendingSettlements.userOwes.map((settlement, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{settlement.toName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-red-600">₹{settlement.amount.toFixed(2)}</span>
                      <Button size="sm" variant="outline">
                        Settle
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {userPendingSettlements.userIsOwed.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  You are owed:
                </div>
                {userPendingSettlements.userIsOwed.map((settlement, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{settlement.fromName}</span>
                    </div>
                    <span className="font-semibold text-green-600">₹{settlement.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* All Group Balances */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Group Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {balances.map((balance, index) => (
              <div key={balance.uid}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{balance.name}</span>
                    {balance.netBalance > 0.01 && (
                      <Badge variant="secondary" className="text-green-600">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        Owed
                      </Badge>
                    )}
                    {balance.netBalance < -0.01 && (
                      <Badge variant="secondary" className="text-red-600">
                        <TrendingDown className="h-3 w-3 mr-1" />
                        Owes
                      </Badge>
                    )}
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-semibold ${
                        balance.netBalance > 0.01
                          ? "text-green-600"
                          : balance.netBalance < -0.01
                            ? "text-red-600"
                            : "text-muted-foreground"
                      }`}
                    >
                      {balance.netBalance > 0.01 ? "+" : ""}₹{balance.netBalance.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Paid ₹{balance.totalPaid.toFixed(2)} • Owes ₹{balance.totalOwed.toFixed(2)}
                    </div>
                  </div>
                </div>
                {index < balances.length - 1 && <Separator className="mt-3" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Optimal Settlement Plan */}
      {settlements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Suggested Settlements</CardTitle>
            <p className="text-sm text-muted-foreground">Minimum transactions needed to settle all balances</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {settlements.map((settlement, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{memberNames[settlement.from] || "Unknown"}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{memberNames[settlement.to] || "Unknown"}</span>
                  </div>
                  <span className="font-semibold">₹{settlement.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
