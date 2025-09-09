import { getGroupExpenses } from "./expenses"

export interface UserBalance {
  uid: string
  name: string
  totalPaid: number
  totalOwed: number
  netBalance: number // positive means they are owed money, negative means they owe money
}

export interface Settlement {
  from: string // uid of person who owes
  to: string // uid of person who is owed
  amount: number
}

// Calculate balances for all users in a group
export const calculateGroupBalances = async (
  groupId: string,
  memberNames: Record<string, string>,
): Promise<UserBalance[]> => {
  try {
    const expenses = await getGroupExpenses(groupId)
    const balances: Record<string, UserBalance> = {}

    // Initialize balances for all members
    Object.keys(memberNames).forEach((uid) => {
      balances[uid] = {
        uid,
        name: memberNames[uid],
        totalPaid: 0,
        totalOwed: 0,
        netBalance: 0,
      }
    })

    // Calculate totals from expenses
    expenses.forEach((expense) => {
      // Add to totalPaid for the person who paid
      if (balances[expense.paidBy]) {
        balances[expense.paidBy].totalPaid += expense.amount
      }

      // Add to totalOwed for each person who shares the expense
      expense.sharedWith.forEach((uid) => {
        if (balances[uid]) {
          balances[uid].totalOwed += expense.splitAmounts[uid] || 0
        }
      })
    })

    // Calculate net balances
    Object.values(balances).forEach((balance) => {
      balance.netBalance = balance.totalPaid - balance.totalOwed
    })

    return Object.values(balances).sort((a, b) => b.netBalance - a.netBalance)
  } catch (error) {
    console.error("Error calculating group balances:", error)
    return []
  }
}

// Calculate optimal settlements to minimize transactions
export const calculateOptimalSettlements = (balances: UserBalance[]): Settlement[] => {
  const settlements: Settlement[] = []

  // Create copies to avoid mutating original data
  const creditors = balances.filter((b) => b.netBalance > 0).map((b) => ({ ...b }))
  const debtors = balances.filter((b) => b.netBalance < 0).map((b) => ({ ...b }))

  // Sort creditors by amount owed (descending) and debtors by amount owed (ascending)
  creditors.sort((a, b) => b.netBalance - a.netBalance)
  debtors.sort((a, b) => a.netBalance - b.netBalance)

  let i = 0,
    j = 0

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i]
    const debtor = debtors[j]

    const settlementAmount = Math.min(creditor.netBalance, Math.abs(debtor.netBalance))

    if (settlementAmount > 0.01) {
      // Only create settlement if amount is significant
      settlements.push({
        from: debtor.uid,
        to: creditor.uid,
        amount: settlementAmount,
      })

      creditor.netBalance -= settlementAmount
      debtor.netBalance += settlementAmount
    }

    if (Math.abs(creditor.netBalance) < 0.01) i++
    if (Math.abs(debtor.netBalance) < 0.01) j++
  }

  return settlements
}

// Get pending settlements for a specific user
export const getUserPendingSettlements = (
  settlements: Settlement[],
  userId: string,
  memberNames: Record<string, string>,
) => {
  const userOwes = settlements
    .filter((s) => s.from === userId)
    .map((s) => ({
      ...s,
      toName: memberNames[s.to] || "Unknown",
    }))

  const userIsOwed = settlements
    .filter((s) => s.to === userId)
    .map((s) => ({
      ...s,
      fromName: memberNames[s.from] || "Unknown",
    }))

  return { userOwes, userIsOwed }
}
