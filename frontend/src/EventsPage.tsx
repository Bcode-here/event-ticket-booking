import { useEffect, useState } from "react";
import { api } from "./api";

type Ticket = { id: number; name: string; venue: string; category: string; startsAt: string; ticketPrice: number; seatsAvailable: number };

const field = "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm";
const colors: Record<string, string> = {
    concert: "from-purple-600 to-pink-500", conference: "from-blue-700 to-cyan-500",
    theatre: "from-rose-700 to-orange-500", sports: "from-emerald-700 to-lime-500",
};
const empty = { name: "", venue: "", category: "", from: "", to: "", minPrice: "", maxPrice: "" };

export default function EventsPage() {
    const [events, setEvents] = useState<Ticket[]>([]);
    const [filters, setFilters] = useState(empty);
    const [counts, setCounts] = useState<Record<number, number>>({});
    const [message, setMessage] = useState("");
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
        api(`/events/search?${query}`).then(setEvents).catch((e) => setMessage(e.message));
    }, [filters, version]);

    async function book(event: Ticket) {
        try {
            const booking = await api(`/events/${event.id}/book`, "POST", { tickets: counts[event.id] ?? 1 });
            setMessage(`Booked ${booking.tickets} ticket(s) for ${event.name}`);
            setVersion(version + 1);
        } catch (e) {
            setMessage((e as Error).message);
        }
    }

    const input = (key: keyof typeof empty, label: string, type = "text") => (
        <label className="flex flex-col text-xs font-medium">{label}
            <input className={field} type={type} value={filters[key]} onChange={(e) => setFilters({ ...filters, [key]: e.target.value })} />
        </label>
    );

    return (
        <section className="mx-auto max-w-6xl p-4">
            <h2 className="text-3xl font-bold">Upcoming events</h2>
            <div className="my-4 flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm">
                {input("name", "Event name")}
                {input("venue", "Venue")}
                <label className="flex flex-col text-xs font-medium">Category
                    <select className={field} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                        <option value="">All</option>
                        {Object.keys(colors).map((c) => <option key={c}>{c}</option>)}
                    </select>
                </label>
                {input("from", "From", "date")}
                {input("to", "To", "date")}
                {input("minPrice", "Min ₹", "number")}
                {input("maxPrice", "Max ₹", "number")}
                <button className={field} onClick={() => setFilters(empty)}>Clear</button>
            </div>
            {message && <p role="status" className="mb-4 rounded-lg bg-blue-100 p-3">{message}</p>}
            {events.length === 0 && <p>No events found.</p>}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => {
                    const closed = event.seatsAvailable === 0 || new Date(event.startsAt) <= new Date();
                    return (
                        <article key={event.id} className="overflow-hidden rounded-xl bg-white shadow transition hover:-translate-y-1 hover:shadow-xl">
                            <div className={`h-28 bg-gradient-to-br p-4 font-semibold capitalize text-white ${colors[event.category] ?? "from-slate-600 to-slate-400"}`}>{event.category}</div>
                            <div className="space-y-2 p-4">
                                <h3 className="font-bold">{event.name}</h3>
                                <p className="text-sm text-slate-600">{event.venue} · {new Date(event.startsAt).toLocaleDateString()}</p>
                                <p className="font-semibold">₹{event.ticketPrice} · {event.seatsAvailable ? `${event.seatsAvailable} seats left` : "Sold out"}</p>
                                <div className="flex gap-2">
                                    <input aria-label="Tickets" className={`${field} w-20`} type="number" min={1} max={event.seatsAvailable} disabled={closed}
                                        value={counts[event.id] ?? 1} onChange={(e) => setCounts({ ...counts, [event.id]: Number(e.target.value) })} />
                                    <button disabled={closed} onClick={() => book(event)} className="flex-1 rounded-lg bg-blue-800 font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300">Book</button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}