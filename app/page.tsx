import { cookies } from 'next/headers';

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#e0f2fe_0%,#f8fafc_45%,#e2e8f0_100%)] px-6 py-20 text-slate-900">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-white/70 bg-white/80 p-10 shadow-2xl shadow-slate-300/40 backdrop-blur">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-sky-700">
          Clinic Management System
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight text-slate-950">
          Secure access for your clinic operations.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Sign in to manage appointments, patients, and clinic administration from one place.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={token ? '/dashboard' : '/login'}
            className="rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-500"
          >
            {token ? 'Open dashboard' : 'Login'}
          </a>
          {!token ? (
            <span className="rounded-full border border-slate-300 px-6 py-3 text-sm text-slate-600">
              Demo ready for API-based authentication
            </span>
          ) : null}
        </div>
      </div>
    </main>
  );
}
