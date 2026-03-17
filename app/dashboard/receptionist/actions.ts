"use server"

import { redirect } from "next/navigation"

import { updateQueueEntryStatus } from "@/app/action/receptionistservice"

type QueueStatus = "waiting" | "in-progress" | "skipped" | "done"

export async function updateQueueStatusAction(formData: FormData) {
  const queueEntryId = String(formData.get("queueEntryId") ?? "").trim()
  const currentStatus = String(formData.get("currentStatus") ?? "").trim() as QueueStatus
  const nextStatus = String(formData.get("nextStatus") ?? "").trim() as QueueStatus
  const date = String(formData.get("date") ?? "").trim()

  await updateQueueEntryStatus(queueEntryId, currentStatus, nextStatus)

  redirect(`/dashboard/receptionist?date=${encodeURIComponent(date)}`)
}