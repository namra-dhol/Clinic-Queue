import { getQueueByDate } from "@/app/action/receptionistservice"

import { updateQueueStatusAction } from "./actions"

type QueueStatus = "waiting" | "in-progress" | "skipped" | "done"

type QueueItem = {
  id: number
  token?: string
  queueToken?: string
  status?: QueueStatus
  patient?: {
    name?: string
    phone?: string
  }
  appointmentId?: number
  appointment?: {
    slot?: string
    patient?: {
      name?: string
      phone?: string
    }
  }
}

type ReceptionistPageProps = {
  searchParams: Promise<{
    date?: string
  }>
}

function getDefaultDate() {
  return new Date().toISOString().slice(0, 10)
}

function getNextStatuses(status?: QueueStatus) {
  if (status === "waiting") {
    return ["in-progress", "skipped"] as const
  }

  if (status === "in-progress") {
    return ["done"] as const
  }

  return [] as const
}

function getStatusClass(status?: string) {
  if (status === "done") {
    return "dashboard-badge bg-emerald-100 text-emerald-700"
  }

  if (status === "in-progress") {
    return "dashboard-badge bg-amber-100 text-amber-700"
  }

  if (status === "skipped") {
    return "dashboard-badge bg-rose-100 text-rose-700"
  }

  return "dashboard-badge bg-sky-100 text-sky-700"
}

export default async function ReceptionistDashboardPage({ searchParams }: ReceptionistPageProps) {
  const resolvedSearchParams = await searchParams
  const date = resolvedSearchParams.date || getDefaultDate()

  try {
    const queue = await getQueueByDate(date) as QueueItem[]

    return (
      <div className="space-y-6">
        <section className="dashboard-panel">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Reception desk</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-950">Daily queue</h2>
              <p className="mt-3 max-w-2xl text-slate-600">
                Select a date to review the queue for your clinic, then update each patient as they move through the visit.
              </p>
            </div>

            <form className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="dashboard-label">
                <span>Date</span>
                <input type="date" name="date" defaultValue={date} className="dashboard-input" />
              </label>
              <button type="submit" className="dashboard-primary-button">Load queue</button>
            </form>
          </div>
        </section>

        <section className="space-y-4">
          {queue.length === 0 ? (
            <p className="dashboard-empty">No queue entries found for {date}.</p>
          ) : (
            queue.map((entry) => {
              const patientName = entry.patient?.name ?? entry.appointment?.patient?.name ?? "Unknown patient"
              const patientPhone = entry.patient?.phone ?? entry.appointment?.patient?.phone
              const token = entry.queueToken ?? entry.token ?? "Pending"
              const status = entry.status ?? "waiting"
              const nextStatuses = getNextStatuses(status)

              return (
                <article key={entry.id} className="dashboard-panel">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-xl font-semibold text-slate-950">{patientName}</h3>
                        <span className={getStatusClass(status)}>{status}</span>
                        <span className="dashboard-badge bg-slate-200 text-slate-700">Token {token}</span>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Queue entry</p>
                          <p className="mt-2 font-semibold text-slate-900">#{entry.id}</p>
                        </div>
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Appointment</p>
                          <p className="mt-2 font-semibold text-slate-900">#{entry.appointmentId ?? "Pending"}</p>
                        </div>
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Slot</p>
                          <p className="mt-2 font-semibold text-slate-900">{entry.appointment?.slot ?? "Not available"}</p>
                        </div>
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Contact</p>
                          <p className="mt-2 font-semibold text-slate-900">{patientPhone ?? "Not available"}</p>
                        </div>
                      </div>
                    </div>

                    <div className="min-w-72 rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-4">
                      <p className="text-sm font-semibold text-slate-900">Update status</p>
                      {nextStatuses.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">No further transitions are allowed for this entry.</p>
                      ) : (
                        <div className="mt-4 flex flex-wrap gap-3">
                          {nextStatuses.map((nextStatus) => (
                            <form key={nextStatus} action={updateQueueStatusAction}>
                              <input type="hidden" name="queueEntryId" value={entry.id} />
                              <input type="hidden" name="currentStatus" value={status} />
                              <input type="hidden" name="nextStatus" value={nextStatus} />
                              <input type="hidden" name="date" value={date} />
                              <button type="submit" className="dashboard-inline-button">
                                Mark {nextStatus}
                              </button>
                            </form>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </section>
      </div>
    )
  } catch (error) {
    return (
      <div className="dashboard-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Reception desk</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">Queue unavailable</h2>
        <p className="dashboard-error mt-6">{error instanceof Error ? error.message : "Unknown error."}</p>
      </div>
    )
  }
}