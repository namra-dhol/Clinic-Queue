import Link from "next/link"

import { getMyAppointments } from "@/app/action/appointmentservice"
import { getMyPrescriptions, getMyReports } from "@/app/action/patientsservice"

import { bookAppointmentAction } from "./actions"

type AppointmentItem = {
  id: number
  date?: string
  slot?: string
  status?: string
  queueToken?: string
  token?: string
  reason?: string
}

type PrescriptionItem = {
  id: number
  notes?: string
  createdAt?: string
}

type ReportItem = {
  id: number
  diagnosis?: string
  remarks?: string
  createdAt?: string
}

function formatDateLabel(value?: string) {
  if (!value) {
    return "Not available"
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: value.includes("T") ? "short" : undefined,
  }).format(date)
}

function getBadgeClass(status?: string) {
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

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unable to load data."
}

export default async function PatientDashboardPage() {
  const [appointmentsResult, prescriptionsResult, reportsResult] = await Promise.allSettled([
    getMyAppointments(),
    getMyPrescriptions(),
    getMyReports(),
  ])

  const appointments = appointmentsResult.status === "fulfilled"
    ? (appointmentsResult.value as AppointmentItem[])
    : []
  const prescriptions = prescriptionsResult.status === "fulfilled"
    ? (prescriptionsResult.value as PrescriptionItem[])
    : []
  const reports = reportsResult.status === "fulfilled"
    ? (reportsResult.value as ReportItem[])
    : []

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-6">
        <article className="dashboard-panel">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Book visit</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">Request a clinic slot</h2>
            </div>
            <p className="text-sm text-slate-500">One appointment per date, slot, and clinic combination.</p>
          </div>

          <form action={bookAppointmentAction} className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="dashboard-label">
              <span>Date</span>
              <input type="date" name="date" className="dashboard-input" required />
            </label>

            <label className="dashboard-label">
              <span>Time slot</span>
              <input type="time" name="slot" className="dashboard-input" required />
            </label>

            <div className="md:col-span-2">
              <button type="submit" className="dashboard-primary-button">
                Book appointment
              </button>
            </div>
          </form>
        </article>

        <article className="dashboard-panel">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Appointments</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">My queue and visits</h2>
            </div>
          </div>

          {appointmentsResult.status === "rejected" ? (
            <p className="dashboard-error mt-6">{getErrorMessage(appointmentsResult.reason)}</p>
          ) : appointments.length === 0 ? (
            <p className="dashboard-empty mt-6">No appointments found for your account yet.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {appointments.map((appointment) => (
                <div key={appointment.id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-950">Appointment #{appointment.id}</h3>
                      <p className="mt-2 text-sm text-slate-600">
                        {formatDateLabel(appointment.date)}{appointment.slot ? ` at ${appointment.slot}` : ""}
                      </p>
                      {appointment.reason ? (
                        <p className="mt-2 text-sm text-slate-500">Reason: {appointment.reason}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className={getBadgeClass(appointment.status)}>{appointment.status ?? "queued"}</span>
                      <span className="dashboard-badge bg-slate-200 text-slate-700">
                        Token {appointment.queueToken ?? appointment.token ?? "Pending"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <Link href={`/dashboard/patient/appointments/${appointment.id}`} className="dashboard-inline-button">
                      View details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="space-y-6">
        <article className="dashboard-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Prescriptions</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">My prescriptions</h2>

          {prescriptionsResult.status === "rejected" ? (
            <p className="dashboard-error mt-6">{getErrorMessage(prescriptionsResult.reason)}</p>
          ) : prescriptions.length === 0 ? (
            <p className="dashboard-empty mt-6">No prescriptions are available yet.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {prescriptions.map((prescription) => (
                <div key={prescription.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-slate-950">Prescription #{prescription.id}</h3>
                    <span className="text-sm text-slate-500">{formatDateLabel(prescription.createdAt)}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{prescription.notes ?? "No notes attached."}</p>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="dashboard-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Reports</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">My reports</h2>

          {reportsResult.status === "rejected" ? (
            <p className="dashboard-error mt-6">{getErrorMessage(reportsResult.reason)}</p>
          ) : reports.length === 0 ? (
            <p className="dashboard-empty mt-6">No reports are available yet.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {reports.map((report) => (
                <div key={report.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-slate-950">Report #{report.id}</h3>
                    <span className="text-sm text-slate-500">{formatDateLabel(report.createdAt)}</span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-800">{report.diagnosis ?? "Diagnosis pending"}</p>
                  <p className="mt-2 text-sm text-slate-600">{report.remarks ?? "No remarks attached."}</p>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  )
}