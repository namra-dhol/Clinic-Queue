"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const APPOINTMENT_API_BASE_URL = "https://cmsback.sampaarsh.cloud"

type StoredUser = {
	clinicId?: number
}

export type BookAppointmentInput = {
	date: string
	slot: string
	clinicId?: number
	doctorId?: number
	reason?: string
}

async function getPatientHeaders() {
	const token = (await cookies()).get("token")?.value

	if (!token) {
		redirect("/login")
	}

	return {
		Authorization: `Bearer ${token}`,
		"Content-Type": "application/json",
	}
}

async function getStoredClinicId(): Promise<number | undefined> {
	const rawUser = (await cookies()).get("user")?.value

	if (!rawUser) {
		return undefined
	}

	try {
		const user = JSON.parse(rawUser) as StoredUser
		return user.clinicId
	} catch {
		return undefined
	}
}

async function patientFetch(path: string, options: RequestInit = {}) {
	const headers = {
		...(await getPatientHeaders()),
		...(options.headers ?? {}),
	}

	const response = await fetch(`${APPOINTMENT_API_BASE_URL}${path}`, {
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

export async function bookAppointment(input: BookAppointmentInput) {
	if (!input.date || !input.slot) {
		throw new Error("Appointment date and slot are required.")
	}

	const payload = {
		appointmentDate: input.date,
		timeSlot: input.slot,
	}

	const res = await patientFetch("/appointments", {
		method: "POST",
		body: JSON.stringify(payload),
	})

	return res.json()
}

export async function getMyAppointments() {
	const preferred = await patientFetch("/appointments/my", {
		method: "GET",
	}).catch(() => null)

	if (preferred) {
		return preferred.json()
	}

	const fallback = await patientFetch("/appointments/me", {
		method: "GET",
	})

	return fallback.json()
}

export async function getAppointmentDetails(appointmentId: number | string) {
	if (!appointmentId) {
		throw new Error("Appointment id is required.")
	}

	const res = await patientFetch(`/appointments/${appointmentId}`, {
		method: "GET",
	})

	return res.json()
}