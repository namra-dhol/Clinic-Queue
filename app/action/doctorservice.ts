"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const DOCTOR_API_BASE_URL = "https://cmsback.sampaarsh.cloud"

type StoredUser = {
	role?: string
	clinicId?: number
}

export type PrescriptionMedicine = {
	name: string
	dosage?: string
	frequency?: string
	duration?: string
}

export type AddPrescriptionInput = {
	medicines: PrescriptionMedicine[] | string[]
	notes?: string
}

export type AddReportInput = {
	diagnosis: string
	tests?: string[]
	remarks?: string
}

async function getDoctorContext() {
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

	if (user.role !== "doctor") {
		throw new Error("Only doctor can access doctor operations.")
	}

	if (!user.clinicId) {
		throw new Error("Clinic assignment is required for doctor operations.")
	}

	return { token }
}

async function doctorFetch(path: string, options: RequestInit = {}) {
	const { token } = await getDoctorContext()

	const headers = {
		Authorization: `Bearer ${token}`,
		"Content-Type": "application/json",
		...(options.headers ?? {}),
	}

	const response = await fetch(`${DOCTOR_API_BASE_URL}${path}`, {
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

export async function getTodaysQueue() {
	const res = await doctorFetch("/doctor/queue", {
		method: "GET",
	})

	return res.json()
}

export async function addPrescription(
	appointmentId: number | string,
	input: AddPrescriptionInput,
) {
	if (!appointmentId) {
		throw new Error("Appointment id is required.")
	}

	if (!input.medicines || input.medicines.length === 0) {
		throw new Error("At least one medicine is required.")
	}

	const payload = {
		appointmentId: Number(appointmentId),
		...input,
	}

	const res = await doctorFetch(`/prescriptions`, {
		method: "POST",
		body: JSON.stringify(payload),
	})

	return res.json()
}

export async function addReport(
	appointmentId: number | string,
	input: AddReportInput,
) {
	if (!appointmentId) {
		throw new Error("Appointment id is required.")
	}

	if (!input.diagnosis || !input.diagnosis.trim()) {
		throw new Error("Diagnosis is required.")
	}

	const payload = {
		appointmentId: Number(appointmentId),
		...input,
	}

	const res = await doctorFetch(`/reports`, {
		method: "POST",
		body: JSON.stringify(payload),
	})

	return res.json()
}


