import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const event = {
    code: "BK1", name: "Show", venue: "Hall", category: "concert",
    startsAt: new Date("2030-01-01"), ticketPrice: 100, seatsAvailable: 10
};

describe("booking tickets", () => {
    let userId: number;
    let eventId: number;
    const post = (path: string, body: object, role = "user") =>
        request(app).post(`/api/events/${eventId}/${path}`)
            .set("Authorization", `Bearer ${jwt.sign({ userId, role }, process.env.JWT_SECRET!)}`)
            .send(body);
    const seats = async () =>
        (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
        userId = (await prisma.user.create({ data: { email: "b@example.com", password: "x" } })).id;
        eventId = (await prisma.event.create({ data: event })).id;
    });
    afterEach(async () => {
        await prisma.booking.deleteMany();
    });

    it("records the booking and reduces seats", async () => {
        const response = await post("book", { tickets: 2 });
        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({ totalPrice: 200, status: "confirmed" });
        expect(await seats()).toBe(8);
    });

    it.each([0, 1.5, 11])("rejects %s tickets", async (tickets) => {
        expect((await post("book", { tickets })).status).toBe(400);
        expect(await seats()).toBe(10);
    });

    it("rejects a past event", async () => {
        await prisma.event.update({ where: { id: eventId }, data: { startsAt: new Date("2020-01-01") } });
        expect((await post("book", { tickets: 1 })).status).toBe(400);
    });

    it("never oversells", async () => {
        const results = await Promise.all([post("book", { tickets: 10 }), post("book", { tickets: 10 })]);
        expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
        expect(await seats()).toBe(0);
    });

    it("lets an admin add seats", async () => {
        expect((await post("add-seats", { seats: 50 }, "admin")).status).toBe(200);
        expect(await seats()).toBe(60);
    });
});