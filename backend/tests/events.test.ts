import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const event = {
    code: "ROCK1", name: "Rock Night", venue: "City Hall", category: "concert",
    startsAt: "2030-01-01T18:00:00Z", ticketPrice: 500, seatsAvailable: 100,
};

const addEvent = (role?: string) => {
    const call = request(app).post("/api/events");
    if (role) {
        const token = jwt.sign({ userId: 1, role }, process.env.JWT_SECRET!);
        call.set("Authorization", `Bearer ${token}`);
    }
    return call.send(event);
};

describe("POST /api/events", () => {
    beforeEach(async () => {
        await prisma.event.deleteMany();
    });

    it("rejects a request without a token", async () => {
        expect((await addEvent()).status).toBe(401);
    });

    it("rejects a normal user", async () => {
        expect((await addEvent("user")).status).toBe(403);
    });

    it("lets an admin add an event", async () => {
        expect((await addEvent("admin")).status).toBe(201);
    });

    it("rejects a duplicate event code", async () => {
        await addEvent("admin");
        expect((await addEvent("admin")).status).toBe(409);
    });
});
describe("event validation", () => {
    it.each([{ ticketPrice: -5 }, { code: undefined }])("rejects %o", async (bad) => {
        const token = jwt.sign({ userId: 1, role: "admin" }, process.env.JWT_SECRET!);
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send({ ...event, code: "BAD1", ...bad });

        expect(response.status).toBe(400);
    });
});