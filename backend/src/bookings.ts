import { Router } from "express";
import { prisma } from "./db.js";
import { requireAuth, requireAdmin } from "./auth.js";
import { isValidTicketCount } from "./ticketCount.js";

export const bookingRoutes = Router();

bookingRoutes.post("/api/events/:id/book", requireAuth, async (req, res) => {
    const id = Number(req.params.id) || 0;
    const tickets = req.body?.tickets;
    const event = await prisma.event.findUnique({ where: { id } });

    if (!event) {
        res.status(404).json({ error: "Event not found" });
        return;
    }
    if (event.startsAt <= new Date()) {
        res.status(400).json({ error: "This event has already started" });
        return;
    }
    if (typeof tickets !== "number" || !isValidTicketCount(tickets, event.seatsAvailable)) {
        res.status(400).json({ error: "Invalid number of tickets" });
        return;
    }

    const booking = await prisma.$transaction(async (tx) => {
        // Reduce seats only if enough are still left
        const { count } = await tx.event.updateMany({
            where: { id, seatsAvailable: { gte: tickets } },
            data: { seatsAvailable: { decrement: tickets } },
        });
        if (count === 0) return null;

        const { ticketPrice } = await tx.event.findUniqueOrThrow({ where: { id } });
        return tx.booking.create({
            data: { userId: res.locals.user.userId, eventId: id, tickets, totalPrice: ticketPrice * tickets },
        });
    });

    if (!booking) {
        res.status(400).json({ error: "Not enough seats available" });
        return;
    }
    res.status(201).json(booking);
});

bookingRoutes.post("/api/events/:id/add-seats", requireAuth, requireAdmin, async (req, res) => {
    const seats = req.body?.seats;
    if (!Number.isInteger(seats) || seats < 1) {
        res.status(400).json({ error: "Seats must be a whole number of at least 1" });
        return;
    }
    const where = { id: Number(req.params.id) || 0 };
    const { count } = await prisma.event.updateMany({ where, data: { seatsAvailable: { increment: seats } } });
    if (count === 0) {
        res.status(404).json({ error: "Event not found" });
        return;
    }
    res.json(await prisma.event.findUnique({ where }));
});
bookingRoutes.get("/api/bookings/me", requireAuth, async (_req, res) => {
    res.json(await prisma.booking.findMany({
        where: { userId: res.locals.user.userId },
        include: { event: true },
        orderBy: { bookedAt: "desc" },
    }));
});

bookingRoutes.post("/api/bookings/:id/cancel", requireAuth, async (req, res) => {
    const id = Number(req.params.id) || 0;
    const booking = await prisma.booking.findUnique({ where: { id }, include: { event: true } });

    if (!booking) {
        res.status(404).json({ error: "Booking not found" });
        return;
    }
    if (booking.userId !== res.locals.user.userId) {
        res.status(403).json({ error: "This is not your booking" });
        return;
    }
    if (booking.event.startsAt <= new Date()) {
        res.status(400).json({ error: "This event has already started" });
        return;
    }

    const cancelled = await prisma.$transaction(async (tx) => {
        // Only a confirmed booking can change, so seats are returned once
        const { count } = await tx.booking.updateMany({
            where: { id, status: "confirmed" },
            data: { status: "cancelled" },
        });
        if (count === 0) return false;
        await tx.event.update({
            where: { id: booking.eventId },
            data: { seatsAvailable: { increment: booking.tickets } },
        });
        return true;
    });

    if (!cancelled) {
        res.status(400).json({ error: "Booking is already cancelled" });
        return;
    }
    res.json({ id, status: "cancelled" });
});