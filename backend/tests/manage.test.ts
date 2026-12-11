import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const data = {
    code: "A1", name: "Show", venue: "Hall", category: "concert",
    startsAt: new Date("2030-01-01"), ticketPrice: 100, seatsAvailable: 10
};
const auth = (role: string) =>
    `Bearer ${jwt.sign({ userId: 1, role }, process.env.JWT_SECRET!)}`;

describe("update and delete events", () => {
    let id: number;
    const put = (role: string, changes = {}) =>
        request(app).put(`/api/events/${id}`).set("Authorization", auth(role))
            .send({ ...data, ...changes });
    const remove = (target: number) =>
        request(app).delete(`/api/events/${target}`).set("Authorization", auth("admin"));

    beforeEach(async () => {
        await prisma.event.deleteMany();
        id = (await prisma.event.create({ data })).id;
    });

    it("rejects a normal user", async () => {
        expect((await put("user")).status).toBe(403);
    });
    it("lets an admin update", async () => {
        expect((await put("admin", { name: "New" })).body.name).toBe("New");
    });
    it("rejects another event's code", async () => {
        await prisma.event.create({ data: { ...data, code: "B2" } });
        expect((await put("admin", { code: "B2" })).status).toBe(409);
    });
    it("lets an admin delete", async () => {
        expect((await remove(id)).status).toBe(204);
    });
    it("returns 404 for a missing event", async () => {
        expect((await remove(999999)).status).toBe(404);
    });
});