"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"

import { addUser } from "@/app/action/adminservice"
import Link from "next/link"

const initialState = {
  error: null,
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" className="dashboard-primary-button w-full" >
      {pending ? "Creating user..." : "Add User"}
    </button>
  )
}

export default function AddUserForm() {
  const [state, formAction] = useActionState(addUser, initialState)

  return (
    <div className="dashboard-panel mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">Add user</h1>
          <p className="mt-3 text-slate-600">Create a receptionist, doctor, or patient account for the clinic.</p>
        </div>

        <Link href="/dashboard/admin/users" className="dashboard-inline-button">
          Back to users
        </Link>
      </div>

      <form action={formAction} className="mt-8 grid gap-4 md:grid-cols-2">
        <label className="dashboard-label">
          <span>Name</span>
          <input name="name" className="dashboard-input" placeholder="Full name" required />
        </label>

        <label className="dashboard-label">
          <span>Email</span>
          <input name="email" type="email" className="dashboard-input" placeholder="name@example.com" required />
        </label>

        <label className="dashboard-label">
          <span>Password</span>
          <input name="password" type="password" className="dashboard-input" placeholder="Temporary password" required />
        </label>

        <label className="dashboard-label">
          <span>Role</span>
          <select name="role" className="dashboard-select" defaultValue="receptionist">
            <option value="receptionist">Receptionist</option>
            <option value="doctor">Doctor</option>
            <option value="patient">Patient</option>
          </select>
        </label>

        <label className="dashboard-label md:col-span-2">
          <span>Phone</span>
          <input name="phone" className="dashboard-input" placeholder="Phone number" />
        </label>

        {state.error ? (
          <p className="dashboard-error md:col-span-2">{state.error}</p>
        ) : null}

        <div className="md:col-span-2">
          <SubmitButton />
        </div>
      </form>
    </div>
  )
}