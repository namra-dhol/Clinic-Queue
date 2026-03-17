import Link from "next/link"

import { logout } from "@/app/action/authservice"
import type { StoredUser } from "@/app/lib/current-user"

type NavItem = {
	href: string
	label: string
	description: string
}

type SidebarProps = {
	user: StoredUser
	items: NavItem[]
}

export default function Sidebar({ user, items }: SidebarProps) {
	return (
		<aside className="dashboard-sidebar">
			<div className="space-y-3 rounded-[1.75rem] border border-white/70 bg-white/90 p-5 shadow-lg shadow-slate-200/70 backdrop-blur">
				<p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-700">
					Clinic Console
				</p>
				<div>
					<h2 className="text-xl font-semibold text-slate-950">{user.name}</h2>
					<p className="mt-1 text-sm text-slate-600">{user.email}</p>
					<p className="mt-3 inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-800">
						{user.role}
					</p>
				</div>
			</div>

			<nav className="space-y-3 rounded-[1.75rem] border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-200/70 backdrop-blur">
				{items.map((item) => (
					<Link key={item.href} href={item.href} className="dashboard-nav-link">
						<span className="text-sm font-semibold text-slate-900">{item.label}</span>
						<span className="text-sm text-slate-500">{item.description}</span>
					</Link>
				))}
			</nav>

			<div className="rounded-[1.75rem] border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-200/70 backdrop-blur">
				<p className="text-sm text-slate-600">
					Clinic: <span className="font-semibold text-slate-900">{user.clinicName}</span>
				</p>
				<p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">{user.clinicCode}</p>

				<form action={logout} className="mt-4">
					<button type="submit" className="dashboard-secondary-button w-full">
						Logout
					</button>
				</form>
			</div>
		</aside>
	)
}
