import { requireAuth, requireAdmin } from "./auth.js";
import jwt from "jsonwebtoken";
import express from "express";
import bcrypt from "bcryptjs";
import { prisma } from "./db.js";
import { eventSchema } from "./eventSchema.js";
import { findUpcomingEvents, searchSchema } from "./searchEvents.js";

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
app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body ?? {};
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

    if (!user || !password || !(await bcrypt.compare(password, user.password))) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
    }

    const token = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET!,
        { expiresIn: "1h" },
    );
    res.json({ token });
});
app.post("/api/events", requireAuth, requireAdmin, async (req, res) => {
    const result = eventSchema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({ error: "Invalid event details" });
        return;
    }

    if (await prisma.event.findUnique({ where: { code: result.data.code } })) {
        res.status(409).json({ error: "Event code already exists" });
        return;
    }

    res.status(201).json(await prisma.event.create({ data: result.data }));
});
app.get("/api/events", requireAuth, async (_req, res) => {
    res.json(await findUpcomingEvents());
});

app.get("/api/events/search", requireAuth, async (req, res) => {
    const result = searchSchema.safeParse(req.query);
    if (!result.success) {
        res.status(400).json({ error: "Invalid search filters" });
        return;
    }
    res.json(await findUpcomingEvents(result.data));
});