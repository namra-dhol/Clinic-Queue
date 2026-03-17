"use client";

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { login } from '../action/authservice';

const initialState = {
    error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-sky-300"
            disabled={pending}
        >
            {pending ? 'Signing in...' : 'Sign in'}
        </button>
    );
}

export default function LoginPage() {
    const [state, formAction] = useActionState(login, initialState);

    return (
        <main className="min-h-screen bg-slate-100 px-4 py-16 text-slate-900">
            <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/70">
                <div className="mb-8">
                    <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-600">
                        Clinic Management
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold">Login</h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Enter your account credentials to access the clinic dashboard.
                    </p>
                </div>

                <form action={formAction} className="space-y-5">
                    <label className="block text-sm font-medium text-slate-700">
                        Email
                        <input
                            type="email"
                            name="email"
                            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            placeholder="you@example.com"
                            required
                        />
                    </label>

                    <label className="block text-sm font-medium text-slate-700">
                        Password
                        <input
                            type="password"
                            name="password"
                            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            placeholder="Enter your password"
                            required
                        />
                    </label>

                    {state.error ? (
                        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {state.error}
                        </p>
                    ) : null}

                    <SubmitButton />
                </form>
            </div>
        </main>
    );
}
