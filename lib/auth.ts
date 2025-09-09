import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
  onAuthStateChanged,
} from "firebase/auth"
import { doc, setDoc, getDoc, collection, query, where, getDocs } from "firebase/firestore"
import { auth, db } from "./firebase"

export interface UserProfile {
  uid: string
  name: string
  phone: string
  upiId?: string
  createdAt: Date
}

// Sign up new user
export const signUp = async (name: string, phone: string, password: string, upiId?:string) => {
  try {
    // Use phone as email for Firebase Auth (append domain)
    const email = `${phone}@khaata.app`
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)

    // Store additional user info in Firestore
    const userProfile: UserProfile = {
      uid: userCredential.user.uid,
      name,
      phone,
      upiId,
      createdAt: new Date(),
    }

    await setDoc(doc(db, "users", userCredential.user.uid), userProfile)

    return { user: userCredential.user, profile: userProfile }
  } catch (error) {
    throw error
  }
}

// Sign in existing user
export const signIn = async (phone: string, password: string) => {
  try {
    const email = `${phone}@khaata.app`
    const userCredential = await signInWithEmailAndPassword(auth, email, password)

    // Get user profile from Firestore
    const userDoc = await getDoc(doc(db, "users", userCredential.user.uid))
    const profile = userDoc.data() as UserProfile

    return { user: userCredential.user, profile }
  } catch (error) {
    throw error
  }
}

// Sign out
export const signOut = async () => {
  try {
    await firebaseSignOut(auth)
  } catch (error) {
    throw error
  }
}

// Get user profile by phone number
export const getUserByPhone = async (phone: string): Promise<UserProfile | null> => {
  try {
    const q = query(collection(db, "users"), where("phone", "==", phone))
    const querySnapshot = await getDocs(q)

    if (!querySnapshot.empty) {
      return querySnapshot.docs[0].data() as UserProfile
    }
    return null
  } catch (error) {
    console.error("Error getting user by phone:", error)
    return null
  }
}

// Auth state observer
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback)
}
