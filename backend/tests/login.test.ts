import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const user = { email: "ravi@example.com", password: "secret123" };

describe("POST /api/auth/login", () => {
    beforeEach(async () => {
        await prisma.user.deleteMany();
        await request(app).post("/api/auth/register").send(user);
    });

    it("returns a token for correct details", async () => {
        const response = await request(app).post("/api/auth/login").send(user);

        expect(response.status).toBe(200);
        expect(response.body.token).toEqual(expect.any(String));
    });

    it("rejects a wrong password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({ ...user, password: "wrong" });

        expect(response.status).toBe(401);
    });
});