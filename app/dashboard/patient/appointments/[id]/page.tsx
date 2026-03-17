import Link from "next/link"

import { getAppointmentDetails } from "@/app/action/appointmentservice"

type AppointmentDetailsPageProps = {
  params: Promise<{
    id: string
  }>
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

function renderList(items: unknown, emptyText: string) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className="dashboard-empty">{emptyText}</p>
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <pre key={index} className="overflow-x-auto  bg-slate-950 p-4 text-sm text-slate-100">
          {JSON.stringify(item, null, 2)}
        </pre>
      ))}
    </div>
  )
}

export default async function AppointmentDetailsPage({ params }: AppointmentDetailsPageProps) {
  const { id } = await params

  try {
    const details = await getAppointmentDetails(id) as Record<string, unknown>

    const { prescription, report } = details

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Appointment detail</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">Appointment #{id}</h2>
          </div>
          <Link href="/dashboard/patient" className="dashboard-inline-button">
            Back to patient workspace
          </Link>
        </div>

        <section className="grid gap-6 lg:grid-cols-3">
          <article className="dashboard-panel lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Visit summary</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Date</p>
                <p className="mt-2 font-semibold text-slate-950">{formatDateLabel(String(details.date ?? ""))}</p>
              </div>
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Slot</p>
                <p className="mt-2 font-semibold text-slate-950">{String(details.slot ?? "Not available")}</p>
              </div>
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Status</p>
                <p className="mt-2 font-semibold text-slate-950">{String(details.status ?? "queued")}</p>
              </div>
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Queue token</p>
                <p className="mt-2 font-semibold text-slate-950">{String(details.queueToken ?? details.token ?? "Pending")}</p>
              </div>
            </div>

            <div className="mt-6 rounded-[1.5rem] bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Reason</p>
              <p className="mt-2 text-slate-700">{String(details.reason ?? "No reason captured.")}</p>
            </div>
          </article>

          <article className="dashboard">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Raw payload</p>
            <pre className="mt-5 overflow-x-auto rounded-[1.25rem] bg-slate-950 p-4 text-sm text-slate-100">
              {JSON.stringify(details, null, 2)}
            </pre>
          </article>
        </section>

        <section className="grid gap-6 -cols-2">
          <article className="dashboard-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Prescription</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-950">Attached medication plan</h3>
            <div className="mt-6">
              {renderList(Array.isArray(prescription) ? prescription : prescription ? [prescription] : [], "Prescription not available yet.")}
            </div>
          </article>

          <article className="dashboard-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Report</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-950">Clinical report</h3>
            <div className="mt-6">
              {renderList(Array.isArray(report) ? report : report ? [report] : [], "Report not available yet.")}
            </div>
          </article>
        </section>
      </div>
    )
  } catch (error) {
    return (
      <div className="dashboard-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Appointment detail</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">Unable to load appointment #{id}</h2>
        <p className="dashboard-error mt-6">{error instanceof Error ? error.message : "Unknown error."}</p>
        <Link href="/dashboard/patient" className="dashboard-inline-button mt-6">
          Back to patient workspace
        </Link>
      </div>
    )
  }
}