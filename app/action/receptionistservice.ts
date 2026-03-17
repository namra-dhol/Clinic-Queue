"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const RECEPTIONIST_API_BASE_URL = "https://cmsback.sampaarsh.cloud"

type StoredUser = {
	role?: string
	clinicId?: number
}

type QueueStatus = "waiting" | "in-progress" | "skipped" | "done"

const ALLOWED_TRANSITIONS: Record<QueueStatus, QueueStatus[]> = {
	waiting: ["in-progress", "skipped"],
	"in-progress": ["done"],
	skipped: [],
	done: [],
}

function isValidDate(date: string) {
	return /^\d{4}-\d{2}-\d{2}$/.test(date)
}

async function getReceptionistContext() {
	const cookieStore = await cookies()
	const token = cookieStore.get("token")?.value

	if (!token) {
		redirect("/login")
	}

	const rawUser = cookieStore.get("user")?.value

	if (!rawUser) {
		throw new Error("User session is missing.")
	}

	let user: StoredUser
	try {
		user = JSON.parse(rawUser) as StoredUser
	} catch {
		throw new Error("Invalid user session data.")
	}

	if (user.role !== "receptionist") {
		throw new Error("Only receptionist can access queue operations.")
	}

	if (!user.clinicId) {
		throw new Error("Clinic assignment is required for receptionist operations.")
	}

	return { token }
}

async function receptionistFetch(path: string, options: RequestInit = {}) {
	const { token } = await getReceptionistContext()

	const headers = {
		Authorization: `Bearer ${token}`,
		"Content-Type": "application/json",
		...(options.headers ?? {}),
	}

	const response = await fetch(`${RECEPTIONIST_API_BASE_URL}${path}`, {
		...options,
		headers,
		cache: "no-store",
	})

	if (!response.ok) {
		let errorMessage = `Request failed with status ${response.status}.`

		try {
			const data = (await response.json()) as {
				message?: string
				error?: string
			}
			errorMessage = data?.message || data?.error || errorMessage
		} catch {
			errorMessage = response.statusText || errorMessage
		}

		throw new Error(errorMessage)
	}

	return response
}

export async function getQueueByDate(date: string) {
	if (!date || !isValidDate(date)) {
		throw new Error("Date must be provided in YYYY-MM-DD format.")
	}

	const queryDate = encodeURIComponent(date)
	const res = await receptionistFetch(`/queue?date=${queryDate}`, {
		method: "GET",
	})

	return res.json()
}

export async function updateQueueEntryStatus(
	queueEntryId: number | string,
	currentStatus: QueueStatus,
	nextStatus: QueueStatus,
) {
	if (!queueEntryId) {
		throw new Error("Queue entry id is required.")
	}

	const allowedNext = ALLOWED_TRANSITIONS[currentStatus] || []
	if (!allowedNext.includes(nextStatus)) {
		throw new Error(`Invalid status transition: ${currentStatus} -> ${nextStatus}.`)
	}

	const res = await receptionistFetch(`/queue/${queueEntryId}`, {
		method: "PATCH",
		body: JSON.stringify({ status: nextStatus }),
	})

	return res.json()
}


