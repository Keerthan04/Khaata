import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  getDoc,
} from "firebase/firestore"
import { db } from "./firebase"
import type { Expense } from "./groups"

// Create a new expense
export const createExpense = async (
  groupId: string,
  title: string,
  amount: number,
  paidBy: string,
  sharedWith: string[],
  splitType: "equal" | "custom" = "equal",
  customSplitAmounts?: Record<string, number>,
  category = "general",
) => {
  try {
    let splitAmounts: Record<string, number> = {}

    if (splitType === "equal") {
      const splitAmount = amount / sharedWith.length
      sharedWith.forEach((uid) => {
        splitAmounts[uid] = splitAmount
      })
    } else if (customSplitAmounts) {
      splitAmounts = customSplitAmounts
    }

    // Initialize status - paidBy is already paid, others are not paid
    const status: Record<string, "paid" | "notPaid"> = {}
    sharedWith.forEach((uid) => {
      status[uid] = uid === paidBy ? "paid" : "notPaid"
    })

    const expenseData = {
      groupId,
      title,
      amount,
      paidBy,
      sharedWith,
      splitType,
      splitAmounts,
      status,
      category,
      createdAt: Timestamp.fromDate(new Date()),
    }

    const docRef = await addDoc(collection(db, "expenses"), expenseData)
    return { id: docRef.id, ...expenseData, createdAt: new Date() }
  } catch (error) {
    throw error
  }
}

// Mark expense as paid by a user
export const markExpensePaid = async (expenseId: string, userId: string) => {
  try {
    const expenseRef = doc(db, "expenses", expenseId)
    const expenseDoc = await getDoc(expenseRef)

    if (!expenseDoc.exists()) {
      throw new Error("Expense not found")
    }

    const expenseData = expenseDoc.data()
    const updatedStatus = {
      ...expenseData.status,
      [userId]: "paid",
    }

    await updateDoc(expenseRef, {
      status: updatedStatus,
    })

    return true
  } catch (error) {
    throw error
  }
}

// Get all expenses for a group
export const getGroupExpenses = async (groupId: string): Promise<Expense[]> => {
  try {
    const q = query(collection(db, "expenses"), where("groupId", "==", groupId), orderBy("createdAt", "desc"))

    const querySnapshot = await getDocs(q)
    const expenses: Expense[] = []

    querySnapshot.forEach((doc) => {
      const data = doc.data()
      expenses.push({
        id: doc.id,
        groupId: data.groupId,
        title: data.title,
        amount: data.amount,
        paidBy: data.paidBy,
        sharedWith: data.sharedWith,
        splitType: data.splitType,
        splitAmounts: data.splitAmounts,
        status: data.status,
        category: data.category,
        createdAt: data.createdAt.toDate(),
      })
    })

    return expenses
  } catch (error) {
    console.error("Error getting group expenses:", error)
    return []
  }
}

// Get active expenses for a group
export const getActiveExpenses = async (groupId: string): Promise<Expense[]> => {
  const allExpenses = await getGroupExpenses(groupId)
  return allExpenses.filter((expense) => {
    const statusValues = Object.values(expense.status)
    return statusValues.some((status) => status === "notPaid")
  })
}

// Get completed expenses for a group
export const getCompletedExpenses = async (groupId: string): Promise<Expense[]> => {
  const allExpenses = await getGroupExpenses(groupId)
  return allExpenses.filter((expense) => {
    const statusValues = Object.values(expense.status)
    return statusValues.every((status) => status === "paid")
  })
}
