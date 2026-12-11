import express from "express";
import bcrypt from "bcryptjs";
import { prisma } from "./db.js";

export const app = express();

app.use(express.json());

app.post("/api/auth/register", async (req, res) => {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
        res.status(400).json({ error: "Email and password are required" });
        return;
    }

    if (await prisma.user.findUnique({ where: { email } })) {
        res.status(409).json({ error: "Email is already registered" });
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { email, password: hashedPassword },
    });

    res.status(201).json({ id: user.id, email: user.email });
});