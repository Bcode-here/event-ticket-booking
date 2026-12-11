import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const auth = (userId: number) =>
    `Bearer ${jwt.sign({ userId, role: "user" }, process.env.JWT_SECRET!)}`;

describe("my bookings and cancellation", () => {
    let userId: number, eventId: number, bookingId: number;
    const cancel = (as = userId) =>
        request(app).post(`/api/bookings/${bookingId}/cancel`).set("Authorization", auth(as));

    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
        userId = (await prisma.user.create({ data: { email: "c@example.com", password: "x" } })).id;
        eventId = (await prisma.event.create({
            data: {
                code: "C1", name: "Show", venue: "Hall", category: "concert",
                startsAt: new Date("2030-01-01"), ticketPrice: 100, seatsAvailable: 8
            }
        })).id;
        bookingId = (await prisma.booking.create({
            data: { userId, eventId, tickets: 2, totalPrice: 200 }
        })).id;
    });
    afterEach(async () => {
        await prisma.booking.deleteMany();
    });

    it("lists only my bookings", async () => {
        const mine = await request(app).get("/api/bookings/me").set("Authorization", auth(userId));
        const other = await request(app).get("/api/bookings/me").set("Authorization", auth(userId + 1));
        expect(mine.body).toHaveLength(1);
        expect(other.body).toHaveLength(0);
    });

    it("cancels and returns the seats", async () => {
        expect((await cancel()).body.status).toBe("cancelled");
        const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
        expect(event.seatsAvailable).toBe(10);
    });

    it("rejects another user", async () => {
        expect((await cancel(userId + 1)).status).toBe(403);
    });

    it("rejects cancelling twice", async () => {
        await cancel();
        expect((await cancel()).status).toBe(400);
    });

    it("rejects cancelling after the event starts", async () => {
        await prisma.event.update({ where: { id: eventId }, data: { startsAt: new Date("2020-01-01") } });
        expect((await cancel()).status).toBe(400);
    });
});