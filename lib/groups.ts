import { collection, doc, getDocs, query, where, orderBy, addDoc, getDoc, Timestamp } from "firebase/firestore"
import { db } from "./firebase"
import { getUserByPhone } from "./auth"

export interface Group {
  id: string
  name: string
  members: string[] // array of user UIDs
  createdBy: string
  createdAt: Date
  memberDetails?: { uid: string; name: string; phone: string }[]
}

export interface Expense {
  id: string
  groupId: string
  title: string
  amount: number
  paidBy: string // uid
  sharedWith: string[] // array of uids
  splitType: "equal" | "custom"
  splitAmounts: Record<string, number> // {"uid1": 200, "uid2": 300, ...}
  status: Record<string, "paid" | "notPaid"> // {"uid1": "paid", "uid2": "notPaid"}
  category?: string
  createdAt: Date
}

// Create a new group
export const createGroup = async (name: string, createdBy: string, memberPhones: string[]) => {
  try {
    // Get member UIDs from phone numbers
    console.log("came here");
    const memberUids = [createdBy] // Include creator

    for (const phone of memberPhones) {
      const user = await getUserByPhone(phone)
      if (user && user.uid !== createdBy) {
        memberUids.push(user.uid)
      }
    }

    const groupData: Omit<Group, "id"> = {
      name,
      members: memberUids,
      createdBy,
      createdAt: new Date(),
    }

    const docRef = await addDoc(collection(db, "groups"), {
      ...groupData,
      createdAt: Timestamp.fromDate(groupData.createdAt),
    })

    return { id: docRef.id, ...groupData }
  } catch (error) {
    throw error
  }
}

// Get groups for a user
export const getUserGroups = async (userId: string): Promise<Group[]> => {
  try {
    const q = query(collection(db, "groups"), where("members", "array-contains", userId), orderBy("createdAt", "desc"))

    const querySnapshot = await getDocs(q)
    const groups: Group[] = []

    for (const doc of querySnapshot.docs) {
      const data = doc.data()
      groups.push({
        id: doc.id,
        name: data.name,
        members: data.members,
        createdBy: data.createdBy,
        createdAt: data.createdAt.toDate(),
      })
    }

    return groups
  } catch (error) {
    console.error("Error getting user groups:", error)
    return []
  }
}

// Get group by ID
export const getGroupById = async (groupId: string): Promise<Group | null> => {
  try {
    const docRef = doc(db, "groups", groupId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      const data = docSnap.data()
      return {
        id: docSnap.id,
        name: data.name,
        members: data.members,
        createdBy: data.createdBy,
        createdAt: data.createdAt.toDate(),
      }
    }

    return null
  } catch (error) {
    console.error("Error getting group:", error)
    return null
  }
}

// Get active expenses for a group
export const getGroupActiveExpenses = async (groupId: string): Promise<Expense[]> => {
  try {
    const q = query(collection(db, "expenses"), where("groupId", "==", groupId), orderBy("createdAt", "desc"))

    const querySnapshot = await getDocs(q)
    const expenses: Expense[] = []

    querySnapshot.forEach((doc) => {
      const data = doc.data()

      // Check if expense is still active (not all members have paid)
      const statusValues = Object.values(data.status)
      const isActive = statusValues.some((status) => status === "notPaid")

      if (isActive) {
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
      }
    })

    return expenses
  } catch (error) {
    console.error("Error getting group expenses:", error)
    return []
  }
}

// Calculate total active expenses for a group
export const getGroupTotalActiveExpenses = async (groupId: string): Promise<number> => {
  try {
    const expenses = await getGroupActiveExpenses(groupId)
    return expenses.reduce((total, expense) => total + expense.amount, 0)
  } catch (error) {
    console.error("Error calculating total expenses:", error)
    return 0
  }
}
