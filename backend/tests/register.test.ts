import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "../src/db.js";
describe("POST /api/auth/register", () => {
    it("rejects a request without an email", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ password: "secret123" });

        expect(response.status).toBe(400);
    });
    beforeEach(async () => {
        await prisma.user.deleteMany();
    });

    it("saves a user with a hashed password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ email: "asha@example.com", password: "secret123" });

        expect(response.status).toBe(201);
        const user = await prisma.user.findUniqueOrThrow({
            where: { email: "asha@example.com" },
        });
        expect(user.password).not.toBe("secret123");
        expect(await bcrypt.compare("secret123", user.password)).toBe(true);
    });
    it("rejects a request without a password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ email: "asha@example.com" });

        expect(response.status).toBe(400);
    });

    it("rejects an email that is already registered", async () => {
        const user = { email: "asha@example.com", password: "secret123" };
        await request(app).post("/api/auth/register").send(user);

        const response = await request(app).post("/api/auth/register").send(user);

        expect(response.status).toBe(409);
    });
});