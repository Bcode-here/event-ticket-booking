import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const make = (code: string, name: string, venue: string, category: string, date: string, ticketPrice: number) =>
    ({ code, name, venue, category, startsAt: new Date(date), ticketPrice, seatsAvailable: 10 });

const get = (url: string) =>
    request(app).get(url).set("Authorization",
        `Bearer ${jwt.sign({ userId: 1, role: "user" }, process.env.JWT_SECRET!)}`);

const codes = (body: { code: string }[]) => body.map((e) => e.code);

describe("listing and searching events", () => {
    beforeEach(async () => {
        await prisma.event.deleteMany();
        await prisma.event.createMany({
            data: [
                make("ROCK", "Rock Night", "City Hall", "concert", "2030-01-01T18:00:00Z", 500),
                make("JAZZ", "Jazz Evening", "Opera House", "theatre", "2030-02-01T18:00:00Z", 900),
                make("OLD", "Old Show", "City Hall", "concert", "2020-01-01T18:00:00Z", 100),
            ]
        });
    });

    it("requires login", async () => {
        expect((await request(app).get("/api/events")).status).toBe(401);
    });

    it("lists only upcoming events", async () => {
        expect(codes((await get("/api/events")).body)).toEqual(["ROCK", "JAZZ"]);
    });

    it.each([
        ["name=jazz", "JAZZ"],
        ["venue=hall", "ROCK"],
        ["category=theatre", "JAZZ"],
        ["from=2030-02-01&to=2030-02-01", "JAZZ"],
        ["maxPrice=600", "ROCK"],
    ])("searches by %s", async (query, code) => {
        expect(codes((await get(`/api/events/search?${query}`)).body)).toEqual([code]);
    });

    it("rejects an invalid price", async () => {
        expect((await get("/api/events/search?maxPrice=abc")).status).toBe(400);
    });
});