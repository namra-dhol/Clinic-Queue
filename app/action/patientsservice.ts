"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const PATIENT_API_BASE_URL = "https://cmsback.sampaarsh.cloud"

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

async function patientFetch(path: string, options: RequestInit = {}) {
	const headers = {
		...(await getPatientHeaders()),
		...(options.headers ?? {}),
	}

	const response = await fetch(`${PATIENT_API_BASE_URL}${path}`, {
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

export async function getMyPrescriptions() {
	const res = await patientFetch("/prescriptions/my", {
		method: "GET",
	})

	return res.json()
}

export async function getMyReports() {
	const res = await patientFetch("/reports/my", {
		method: "GET",
	})

	return res.json()
}

