"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, DollarSign } from "lucide-react"
import type { Group } from "@/lib/groups"
import { getGroupTotalActiveExpenses } from "@/lib/groups"
import { useRouter } from "next/navigation"

interface GroupCardProps {
  group: Group
}

export const GroupCard: React.FC<GroupCardProps> = ({ group }) => {
  const [totalExpenses, setTotalExpenses] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchTotalExpenses = async () => {
      try {
        const total = await getGroupTotalActiveExpenses(group.id)
        setTotalExpenses(total)
      } catch (error) {
        console.error("Error fetching total expenses:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTotalExpenses()
  }, [group.id])

  const handleClick = () => {
    router.push(`/groups/${group.id}`)
  }

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleClick}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-balance">{group.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{group.members.length} members</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            Active
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <DollarSign className="h-4 w-4 text-primary" />
          <span className="font-medium">
            {loading ? (
              <span className="animate-pulse">Loading...</span>
            ) : (
              `₹${totalExpenses.toFixed(2)} active expenses`
            )}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
