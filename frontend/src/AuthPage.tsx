import { useState } from "react";
import type { SyntheticEvent } from "react";
import { api } from "./api";

const input = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100";

export default function AuthPage({ onLogin }: { onLogin: (token: string) => void }) {
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);

    async function submit(e: SyntheticEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (isRegister) await api("/auth/register", "POST", { email, password });
            const { token } = await api("/auth/login", "POST", { email, password });
            onLogin(token);
        } catch (err) {
            setError((err as Error).message);
        }
        finally {
            setLoading(false);
        }
    }

    const tab = (active: boolean) =>
        `flex-1 rounded-md py-2 ${active ? "bg-white font-semibold text-blue-800 shadow" : ""}`;

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-100 p-4">
            <h1 className="mb-6 text-3xl font-bold">🎟️ bvent</h1>
            <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex rounded-lg bg-slate-100 p-1">
                    <button type="button" className={tab(!isRegister)} onClick={() => setIsRegister(false)}>Sign in</button>
                    <button type="button" className={tab(isRegister)} onClick={() => setIsRegister(true)}>Register</button>
                </div>
                <label className="block text-sm font-medium">Email address
                    <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="block text-sm font-medium">Password
                    <input className={input} type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password
                </label>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <button disabled={loading} className="w-full rounded-lg bg-blue-800 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg disabled:opacity-60">
                    {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in to bvent"}
                </button>
            </form>
        </main>
    );
}