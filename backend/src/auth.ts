import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

export const requireAuth: RequestHandler = (req, res, next) => {
    const token = req.headers.authorization?.replace("Bearer ", "");
    try {
        res.locals.user = jwt.verify(token ?? "", process.env.JWT_SECRET!);
        next();
    } catch {
        res.status(401).json({ error: "Please log in" });
    }
};

export const requireAdmin: RequestHandler = (_req, res, next) => {
    if (res.locals.user.role !== "admin") {
        res.status(403).json({ error: "Admins only" });
        return;
    }
    next();
};