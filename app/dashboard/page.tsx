import Link from "next/link"

import { requireCurrentUser } from "@/app/lib/current-user"

function getRoleSummary(role: string) {
  if (role === "patient") {
    return {
      title: "Your care timeline",
      description: "Book a slot, track queue status, and review visit outcomes from one place.",
      actions: [
        {
          href: "/dashboard/patient",
          label: "Open patient workspace",
          note: "Appointments, prescriptions, and reports",
        },
      ],
    }
  }

  if (role === "receptionist") {
    return {
      title: "Front desk queue control",
      description: "Review the daily queue by date and move patients through waiting, in-progress, skipped, and done states.",
      actions: [
        {
          href: "/dashboard/receptionist",
          label: "Open queue workspace",
          note: "Daily queue and status updates",
        },
      ],
    }
  }

  if (role === "doctor") {
    return {
      title: "Clinical workflow",
      description: "Review today’s queue, then capture prescriptions and reports per appointment.",
      actions: [
        {
          href: "/dashboard/doctor",
          label: "Open doctor workspace",
          note: "Queue, prescriptions, and reports",
        },
      ],
    }
  }

  return {
    title: "Administration overview",
    description: "Manage clinics and users, and supervise operational counts for the system.",
    actions: [
      {
        href: "/dashboard/admin/clinic",
        label: "View clinic details",
        note: "Counts and identifiers",
      },
      {
        href: "/dashboard/admin/users",
        label: "Manage users",
        note: "Create and review system users",
      },
    ],
  }
}

export default async function DashboardHomePage() {
  const user = await requireCurrentUser()
  const summary = getRoleSummary(user.role)

  return (
    <div className="space-y-6">
      <section className="dashboard-hero">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-700">Welcome back</p>
          <h2 className="mt-4 text-4xl font-semibold text-slate-950">{summary.title}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">{summary.description}</p>
        </div>
        <div className="grid gap-3 sm:min-w-72">
          {summary.actions.map((action) => (
            <Link key={action.href} href={action.href} className="dashboard-primary-button text-center">
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="dashboard-panel lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Account</p>
          <h3 className="mt-3 text-2xl font-semibold text-slate-950">{user.name}</h3>
          <p className="mt-2 text-slate-600">{user.email}</p>
          <p className="mt-6 text-sm text-slate-500">Role: <span className="font-semibold text-slate-900">{user.role}</span></p>
        </article>

        <article className="dashboard-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Clinic</p>
          <h3 className="mt-3 text-2xl font-semibold text-slate-950">{user.clinicName}</h3>
          <p className="mt-2 text-slate-600">Code {user.clinicCode}</p>
          <p className="mt-6 text-sm text-slate-500">Each workspace view is scoped to this clinic.</p>
        </article>
      </section>
    </div>
  )
}