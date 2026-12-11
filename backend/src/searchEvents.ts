import { z } from "zod";
import { prisma } from "./db.js";

export const searchSchema = z.object({
    name: z.string().optional(),
    venue: z.string().optional(),
    category: z.string().optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
});

export function findUpcomingEvents(filters: z.infer<typeof searchSchema> = {}) {
    const { name, venue, category, from, to, minPrice, maxPrice } = filters;
    to?.setUTCHours(23, 59, 59, 999); // include the whole last day

    return prisma.event.findMany({
        where: {
            name: { contains: name },
            venue: { contains: venue },
            category,
            startsAt: { gt: new Date(), gte: from, lte: to },
            ticketPrice: { gte: minPrice, lte: maxPrice },
        },
        orderBy: { startsAt: "asc" },
    });
}