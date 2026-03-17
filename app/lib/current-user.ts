import { cookies } from "next/headers"
import { redirect } from "next/navigation"

export type UserRole = "admin" | "doctor" | "patient" | "receptionist"

export type StoredUser = {
  id: number
  name: string
  email: string
  role: UserRole
  clinicId: number
  clinicName: string
  clinicCode: string
}

function parseStoredUser(value: string | undefined): StoredUser | null {
  if (!value) {
    return null
  }

  try {
    return JSON.parse(value) as StoredUser
  } catch {
    return null
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get("token")?.value

  if (!token) {
    return null
  }

  return parseStoredUser(cookieStore.get("user")?.value)
}

export async function requireCurrentUser() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return user
}