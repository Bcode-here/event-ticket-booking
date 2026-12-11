import EventsPage from "./EventsPage";
import { useState } from "react";
import AuthPage from "./AuthPage";


export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  function login(newToken: string) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  if (!token) return <AuthPage onLogin={login} />;

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between bg-white px-6 py-3 shadow-sm">
        <h1 className="text-xl font-bold">🎟️ bvent</h1>
        <button className="rounded-lg border px-4 py-2" onClick={logout}>Sign out</button>
      </nav>
      <EventsPage />
    </main>
  );
}