'use server'

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

const ADMIN_API_BASE_URL = "https://cmsback.sampaarsh.cloud/admin"

export type AddUserState = {
  error: string | null
}

const defaultAddUserState: AddUserState = {
  error: null,
}



async function getAdminHeaders() {
  const token = (await cookies()).get("token")?.value

  if (!token) {
    redirect("/login")
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }
}



async function adminFetch(path: string, options: RequestInit = {}) {
  const headers = {
    ...(await getAdminHeaders()),
    ...(options.headers ?? {}),
  }

  const response = await fetch(`${ADMIN_API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  })

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}.`

    try {
      const data = await response.json() as {
        message?: string
        error?: string
      }
      errorMessage = data?.message || data?.error || errorMessage
    } catch {
      errorMessage = response.statusText
    }

    throw new Error(errorMessage)
  }

  return response
}


export async function getAllUsers() {
  const res = await adminFetch("/users", {
    method: "GET",
  })

  return res.json()
}


export async function getAllClinics() {
  const res = await adminFetch("/clinic", {
    method: "GET",
  })

  return res.json()
}


export async function addUser(
  _previousState: AddUserState = defaultAddUserState,
  formData: FormData,
): Promise<AddUserState> {
  void _previousState

  const rawRole = String(formData.get("role") ?? "").trim()
  const userData = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? "").trim(),
    role: rawRole.toLowerCase(),
    phone: String(formData.get("phone") ?? "").trim(),
  }

  if (!userData.name || !userData.email || !userData.password || !userData.role) {
    return { error: "Name, email, password and role are required." }
  }

  try {
    await adminFetch("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    })
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to add user.",
    }
  }

  revalidatePath("/dashboard/admin/users")
  redirect("/dashboard/admin/users")
}