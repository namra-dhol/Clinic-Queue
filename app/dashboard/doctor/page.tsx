import { getTodaysQueue } from "@/app/action/doctorservice"

import { addPrescriptionAction, addReportAction } from "./actions"

type DoctorQueueItem = {
  id?: number
  token?: string
  queueToken?: string
  appointmentId?: number
  patient?: {
    name?: string
    age?: number
    gender?: string
  }
  appointment?: {
    id?: number
    slot?: string
    patient?: {
      name?: string
      age?: number
      gender?: string
    }
  }
}

export default async function DoctorDashboardPage() {
  try {
    const queue = await getTodaysQueue() as DoctorQueueItem[]

    return (
      <div className="space-y-6">
        <section className="dashboard-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Doctor console</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-950">Today’s queue</h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Review each queued patient and attach a prescription or report directly to the appointment.
          </p>
        </section>

        {queue.length === 0 ? (
          <p className="dashboard-empty">No patients are currently queued for today.</p>
        ) : (
          <section className="space-y-6">
            {queue.map((entry, index) => {
              const appointmentId = entry.appointmentId ?? entry.appointment?.id
              const patient = entry.patient ?? entry.appointment?.patient

              return (
                <article key={appointmentId ?? index} className="dashboard-panel">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-2xl font-semibold text-slate-950">{patient?.name ?? "Unknown patient"}</h3>
                        <span className="dashboard-badge bg-sky-100 text-sky-700">
                          Token {entry.queueToken ?? entry.token ?? "Pending"}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Appointment</p>
                          <p className="mt-2 font-semibold text-slate-900">#{appointmentId ?? "Unknown"}</p>
                        </div>
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Slot</p>
                          <p className="mt-2 font-semibold text-slate-900">{entry.appointment?.slot ?? "Not available"}</p>
                        </div>
                        <div className="rounded-[1.25rem] bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">Profile</p>
                          <p className="mt-2 font-semibold text-slate-900">
                            {patient?.age ? `${patient.age} years` : "Age N/A"}
                            {patient?.gender ? `, ${patient.gender}` : ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-6 xl:grid-cols-2">
                    <form action={addPrescriptionAction} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
                      <input type="hidden" name="appointmentId" value={appointmentId ?? ""} />
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Prescription</p>
                      <h4 className="mt-2 text-xl font-semibold text-slate-950">Add medicines</h4>

                      <label className="dashboard-label mt-5">
                        <span>Medicines</span>
                        <textarea
                          name="medicines"
                          rows={6}
                          className="dashboard-textarea"
                          placeholder="Format: Medicine Name | Dosage | Duration&#10;Example: Paracetamol | 500mg | 5 days&#10;One medicine per line"
                          required
                        />
                      </label>

                      <label className="dashboard-label mt-4">
                        <span>Notes</span>
                        <textarea
                          name="notes"
                          rows={4}
                          className="dashboard-textarea"
                          placeholder="Dosage guidance, timing, or follow-up advice"
                        />
                      </label>

                      <button type="submit" className="dashboard-primary-button mt-5">
                        Save prescription
                      </button>
                    </form>

                    <form action={addReportAction} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
                      <input type="hidden" name="appointmentId" value={appointmentId ?? ""} />
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Report</p>
                      <h4 className="mt-2 text-xl font-semibold text-slate-950">Add clinical report</h4>

                      <label className="dashboard-label mt-5">
                        <span>Diagnosis</span>
                        <input
                          type="text"
                          name="diagnosis"
                          className="dashboard-input"
                          placeholder="Primary diagnosis"
                          required
                        />
                      </label>

                      <label className="dashboard-label mt-4">
                        <span>Tests</span>
                        <textarea
                          name="tests"
                          rows={4}
                          className="dashboard-textarea"
                          placeholder="One recommended test per line"
                        />
                      </label>

                      <label className="dashboard-label mt-4">
                        <span>Remarks</span>
                        <textarea
                          name="remarks"
                          rows={4}
                          className="dashboard-textarea"
                          placeholder="Clinical observations or next steps"
                        />
                      </label>

                      <button type="submit" className="dashboard-primary-button mt-5">
                        Save report
                      </button>
                    </form>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </div>
    )
  } catch (error) {
    return (
      <div className="dashboard-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Doctor console</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">Queue unavailable</h2>
        <p className="dashboard-error mt-6">{error instanceof Error ? error.message : "Unknown error."}</p>
      </div>
    )
  }
}