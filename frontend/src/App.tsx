import AdminPage from "./AdminPage";
import EventsPage from "./EventsPage";
import { useState } from "react";
import AuthPage from "./AuthPage";
import MyBookingsPage from "./MyBookingsPage";


export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [page, setPage] = useState<"events" | "bookings" | "admin">("events");
  const isAdmin = token ? JSON.parse(atob(token.split(".")[1])).role === "admin" : false;
  function login(newToken: string) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  if (!token) return <AuthPage onLogin={login} />;

  const tab = (name: typeof page) =>
    `rounded-lg px-4 py-2 font-medium ${page === name ? "bg-blue-100 text-blue-800" : "hover:bg-slate-100"}`;

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="flex flex-wrap items-center justify-between gap-2 bg-white px-6 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          <h1 className="mr-4 text-xl font-bold">🎟️ bvent</h1>
          <button className={tab("events")} onClick={() => setPage("events")}>Upcoming Events</button>
          <button className={tab("bookings")} onClick={() => setPage("bookings")}>My Bookings</button>
          {isAdmin && <button className={tab("admin")} onClick={() => setPage("admin")}>Admin</button>}
        </div>
        <button className="rounded-lg border px-4 py-2 hover:bg-slate-100" onClick={logout}>Sign out</button>
      </nav>
      {page === "events" && <EventsPage />}
      {page === "bookings" && <MyBookingsPage />}
      {page === "admin" && isAdmin && <AdminPage />}
    </main>
  );
}