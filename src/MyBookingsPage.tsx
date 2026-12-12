import { useEffect, useState } from "react";
import { api } from "./api";

type Booking = {
    id: number; tickets: number; totalPrice: number; status: string; bookedAt: string;
    event: { name: string; venue: string; startsAt: string };
};

const filters = ["all", "confirmed", "cancelled"];

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [filter, setFilter] = useState("all");
    const [message, setMessage] = useState("");
    const [version, setVersion] = useState(0);

    useEffect(() => {
        api("/bookings/me").then(setBookings).catch((e) => setMessage(e.message));
    }, [version]);

    async function cancel(id: number) {
        if (!window.confirm("Cancel this booking?")) return;
        try {
            await api(`/bookings/${id}/cancel`, "POST");
            setMessage("Booking cancelled. Your seats were released.");
            setVersion(version + 1);
        } catch (e) {
            setMessage((e as Error).message);
        }
    }

    const shown = bookings.filter((b) => filter === "all" || b.status === filter);

    return (
        <section className="mx-auto max-w-6xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-3xl font-bold">My Bookings</h2>
                <div className="flex rounded-lg bg-white p-1 shadow-sm">
                    {filters.map((f) => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`rounded-md px-4 py-1.5 text-sm capitalize ${filter === f ? "bg-blue-800 font-semibold text-white" : "hover:bg-slate-100"}`}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>
            {message && <p role="status" className="my-4 rounded-lg bg-blue-100 p-3">{message}</p>}
            {shown.length === 0 && <p className="mt-6 text-slate-600">No bookings to show.</p>}
            <div className="mt-4 grid gap-5 md:grid-cols-2">
                {shown.map((b) => {
                    const canCancel = b.status === "confirmed" && new Date(b.event.startsAt) > new Date();
                    return (
                        <article key={b.id} className="rounded-xl bg-white p-5 shadow transition hover:shadow-lg">
                            <div className="flex items-start justify-between">
                                <h3 className="text-lg font-bold">{b.event.name}</h3>
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${b.status === "confirmed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                    {b.status}
                                </span>
                            </div>
                            <p className="text-sm text-slate-600">{b.event.venue} · {new Date(b.event.startsAt).toLocaleString()}</p>
                            <dl className="my-4 grid grid-cols-3 gap-2 border-t pt-3 text-sm">
                                <div><dt className="text-slate-500">Tickets</dt><dd className="font-semibold">{b.tickets}</dd></div>
                                <div><dt className="text-slate-500">Total paid</dt><dd className="font-semibold">₹{b.totalPrice}</dd></div>
                                <div><dt className="text-slate-500">Booked on</dt><dd className="font-semibold">{new Date(b.bookedAt).toLocaleDateString()}</dd></div>
                            </dl>
                            {canCancel && (
                                <button onClick={() => cancel(b.id)} className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100">
                                    Cancel booking
                                </button>
                            )}
                        </article>
                    );
                })}
            </div>
        </section>
    );
}