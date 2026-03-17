"use server"

import { redirect } from "next/navigation"

import { bookAppointment } from "@/app/action/appointmentservice"

function formatTimeSlot(time: string): string {
  // Convert time input "10:00" to slot format "10:00-10:15"
  const [hours, minutes] = time.split(":")
  const startTime = `${hours}:${minutes}`
  
  const totalMinutes = parseInt(minutes) + 15
  const endMinutes = totalMinutes % 60
  const hourOffset = Math.floor(totalMinutes / 60)
  const endHours = String(parseInt(hours) + hourOffset).padStart(2, "0")
  
  const endTime = `${endHours}:${String(endMinutes).padStart(2, "0")}`
  return `${startTime}-${endTime}`
}

export async function bookAppointmentAction(formData: FormData) {
  const date = String(formData.get("date") ?? "").trim()
  const slot = String(formData.get("slot") ?? "").trim()

  await bookAppointment({
    date,
    slot: formatTimeSlot(slot),
  })

  redirect("/dashboard/patient")
}