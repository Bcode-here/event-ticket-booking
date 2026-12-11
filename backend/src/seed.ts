import "dotenv/config";
import { prisma } from "./db.js";

const rows = [
    ["JAZZ1", "Midnight Jazz Quartet", "Blue Note Hall", "concert", "2027-01-18", 800, 14],
    ["TECH1", "Design Systems Summit", "Pune Pavilion", "conference", "2027-02-06", 1500, 4],
    ["PLAY1", "The Last Act", "City Theatre", "theatre", "2027-01-20", 400, 0],
    ["RUN1", "City Marathon", "Central Ground", "sports", "2027-03-01", 300, 50],
] as const;

for (const [code, name, venue, category, date, ticketPrice, seatsAvailable] of rows) {
    const data = { code, name, venue, category, startsAt: new Date(date), ticketPrice, seatsAvailable };
    await prisma.event.upsert({ where: { code }, update: data, create: data });
}
console.log("Sample events added");