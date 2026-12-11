import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";

describe("POST /api/auth/register", () => {
    it("rejects a request without an email", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ password: "secret123" });

        expect(response.status).toBe(400);
    });
});