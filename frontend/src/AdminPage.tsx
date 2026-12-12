import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { api } from "./api";

type Ticket = {
    id: number; code: string; name: string; venue: string; category: string;
    startsAt: string; ticketPrice: number; seatsAvailable: number;
};

const categories = ["concert", "conference", "sports", "theatre"];
const field = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100";
const blank = { code: "", name: "", venue: "", category: "concert", startsAt: "", ticketPrice: "", seatsAvailable: "" };

// Turns a stored date into the format a datetime-local input needs
function toInput(iso: string) {
    const date = new Date(iso);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
}

export default function AdminPage() {
    const [events, setEvents] = useState<Ticket[]>([]);
    const [form, setForm] = useState(blank);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [extra, setExtra] = useState<Record<number, number>>({});
    const [message, setMessage] = useState("");
    const [version, setVersion] = useState(0);

    useEffect(() => {
        api("/events").then(setEvents).catch((e) => setMessage(e.message));
    }, [version]);

    const refresh = () => setVersion((v) => v + 1);

    async function save(e: SyntheticEvent) {
        e.preventDefault();
        const body = {
            code: form.code, name: form.name, venue: form.venue, category: form.category,
            startsAt: new Date(form.startsAt).toISOString(),
            ticketPrice: Number(form.ticketPrice), seatsAvailable: Number(form.seatsAvailable),
        };
        try {
            if (editingId) await api(`/events/${editingId}`, "PUT", body);
            else await api("/events", "POST", body);
            setMessage(editingId ? "Event updated" : "Event added");
            setForm(blank);
            setEditingId(null);
            refresh();
        } catch (err) {
            setMessage((err as Error).message);
        }
    }

    function edit(event: Ticket) {
        setEditingId(event.id);
        setForm({
            code: event.code, name: event.name, venue: event.venue, category: event.category,
            startsAt: toInput(event.startsAt), ticketPrice: String(event.ticketPrice),
            seatsAvailable: String(event.seatsAvailable),
        });
    }

    async function remove(event: Ticket) {
        if (!window.confirm(`Delete "${event.name}"? Its bookings will be deleted too.`)) return;
        try {
            await api(`/events/${event.id}`, "DELETE");
            setMessage("Event deleted");
            refresh();
        } catch (err) {
            setMessage((err as Error).message);
        }
    }

    async function addSeats(event: Ticket) {
        try {
            await api(`/events/${event.id}/add-seats`, "POST", { seats: extra[event.id] ?? 0 });
            setMessage(`Seats added to ${event.name}`);
            setExtra({ ...extra, [event.id]: 0 });
            refresh();
        } catch (err) {
            setMessage((err as Error).message);
        }
    }

    const set = (key: keyof typeof blank) => (e: { target: { value: string } }) =>
        setForm({ ...form, [key]: e.target.value });

    return (
        <section className="mx-auto max-w-6xl p-4">
            <h2 className="text-3xl font-bold">Admin events &amp; seats</h2>
            {message && <p role="status" className="my-4 rounded-lg bg-blue-100 p-3">{message}</p>}
            <div className="mt-4 grid gap-6 lg:grid-cols-3">
                <form onSubmit={save} className="space-y-3 rounded-xl bg-white p-5 shadow lg:col-span-1">
                    <h3 className="text-lg font-bold">{editingId ? "Edit event" : "Add new event"}</h3>
                    <label className="block text-sm font-medium">Event code<input className={field} required value={form.code} onChange={set("code")} /></label>
                    <label className="block text-sm font-medium">Event name<input className={field} required value={form.name} onChange={set("name")} /></label>
                    <label className="block text-sm font-medium">Venue<input className={field} required value={form.venue} onChange={set("venue")} /></label>
                    <label className="block text-sm font-medium">Category
                        <select className={field} value={form.category} onChange={set("category")}>
                            {categories.map((c) => <option key={c}>{c}</option>)}
                        </select>
                    </label>
                    <label className="block text-sm font-medium">Date and time<input className={field} type="datetime-local" required value={form.startsAt} onChange={set("startsAt")} /></label>
                    <div className="grid grid-cols-2 gap-3">
                        <label className="block text-sm font-medium">Price (₹)<input className={field} type="number" min={0} required value={form.ticketPrice} onChange={set("ticketPrice")} /></label>
                        <label className="block text-sm font-medium">Seats<input className={field} type="number" min={0} required value={form.seatsAvailable} onChange={set("seatsAvailable")} /></label>
                    </div>
                    <button className="w-full rounded-lg bg-blue-800 py-2.5 font-semibold text-white transition hover:bg-blue-700">
                        {editingId ? "Save changes" : "+ Add event"}
                    </button>
                    {editingId && (
                        <button type="button" className="w-full rounded-lg border py-2.5" onClick={() => { setEditingId(null); setForm(blank); }}>
                            Cancel editing
                        </button>
                    )}
                </form>

                <div className="space-y-4 lg:col-span-2">
                    <h3 className="text-lg font-bold">Event inventory <span className="text-sm font-normal text-slate-500">({events.length} upcoming)</span></h3>
                    {events.map((event) => (
                        <article key={event.id} className="rounded-xl bg-white p-4 shadow">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h4 className="font-bold">{event.name} <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize">{event.category}</span></h4>
                                    <p className="text-sm text-slate-600">{event.code} · {event.venue} · {new Date(event.startsAt).toLocaleString()}</p>
                                    <p className="mt-1 font-semibold">₹{event.ticketPrice} · {event.seatsAvailable} seats available</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => edit(event)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-100">Edit</button>
                                    <button onClick={() => remove(event)} className="rounded-lg bg-red-50 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100">Delete</button>
                                </div>
                            </div>
                            <div className="mt-3 flex gap-2 border-t pt-3">
                                <input aria-label="Seats to add" type="number" min={1} placeholder="Seats to add" className={`${field} w-40`}
                                    value={extra[event.id] || ""} onChange={(e) => setExtra({ ...extra, [event.id]: Number(e.target.value) })} />
                                <button onClick={() => addSeats(event)} className="rounded-lg bg-blue-50 px-4 font-semibold text-blue-800 hover:bg-blue-100">Add seats</button>
                            </div>
                        </article>
                    ))}
                    {events.length === 0 && <p className="text-slate-600">No upcoming events yet.</p>}
                </div>
            </div>
        </section>
    );
}