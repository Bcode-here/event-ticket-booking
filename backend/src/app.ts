import express from "express";

export const app = express();

app.use(express.json());

app.post("/api/auth/register", (req, res) => {
    const { email } = req.body ?? {};

    if (!email) {
        res.status(400).json({ error: "Email is required" });
        return;
    }

    res.status(501).json({ error: "Registration is not built yet" });
});