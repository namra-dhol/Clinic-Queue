"use server"

import { redirect } from "next/navigation"

import { addPrescription, addReport } from "@/app/action/doctorservice"

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function parseMedicines(medicinesText: string) {
  const lines = splitLines(medicinesText)
  return lines.map((line) => {
    const [name, dosage, duration] = line.split("|").map((part) => part.trim())
    
    if (!name) {
      throw new Error("Medicine name is required for each medicine.")
    }
    
    return {
      name,
      dosage: dosage || undefined,
      duration: duration || undefined,
    }
  })
}

export async function addPrescriptionAction(formData: FormData) {
  const appointmentId = String(formData.get("appointmentId") ?? "").trim()
  const medicinesText = String(formData.get("medicines") ?? "").trim()
  const notes = String(formData.get("notes") ?? "").trim()

  const medicines = parseMedicines(medicinesText)

  await addPrescription(appointmentId, {
    medicines,
    notes: notes || undefined,
  })

  redirect("/dashboard/doctor")
}

export async function addReportAction(formData: FormData) {
  const appointmentId = String(formData.get("appointmentId") ?? "").trim()
  const diagnosis = String(formData.get("diagnosis") ?? "").trim()
  const tests = splitLines(String(formData.get("tests") ?? ""))
  const remarks = String(formData.get("remarks") ?? "").trim()

  await addReport(appointmentId, {
    diagnosis,
    tests,
    remarks: remarks || undefined,
  })

  redirect("/dashboard/doctor")
}