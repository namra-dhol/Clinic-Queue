import Sidebar from "@/app/components/sidebar"
import { requireCurrentUser } from "@/app/lib/current-user"

type DashboardLayoutProps = {
  children: React.ReactNode
}

function getNavItems(role: string) {
  if (role === "admin") {
    return [
      {
        href: "/dashboard",
        label: "Overview",
        description: "Admin landing and shortcuts",
      },
      {
        href: "/dashboard/admin/clinic",
        label: "Clinic",
        description: "Clinic information and counts",
      },
      {
        href: "/dashboard/admin/users",
        label: "Users",
        description: "Manage clinic users",
      },
    ]
  }

  if (role === "patient") {
    return [
      {
        href: "/dashboard",
        label: "Overview",
        description: "Booking and visit summary",
      },
      {
        href: "/dashboard/patient",
        label: "Appointments",
        description: "Book and review appointments",
      },
    ]
  }

  if (role === "receptionist") {
    return [
      {
        href: "/dashboard",
        label: "Overview",
        description: "Queue operations at a glance",
      },
      {
        href: "/dashboard/receptionist",
        label: "Daily Queue",
        description: "View and update queue status",
      },
    ]
  }

  return [
    {
      href: "/dashboard",
      label: "Overview",
      description: "Today’s patients and tasks",
    },
    {
      href: "/dashboard/doctor",
      label: "Doctor Queue",
      description: "Queue, prescriptions, and reports",
    },
  ]
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const user = await requireCurrentUser()

  return (
    <main className="dashboard-shell">
      <Sidebar user={user} items={getNavItems(user.role)} />

      <section className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-700">
              Clinic Workspace
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950">Operational dashboard</h1>
          </div>
          <div className="rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm text-slate-600 shadow-sm">
            Clinic ID: <span className="font-semibold text-slate-900">{user.clinicId}</span>
          </div>
        </header>

        {children}
      </section>
    </main>
  )
}