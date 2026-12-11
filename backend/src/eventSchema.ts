import { z } from "zod";

export const eventSchema = z.object({
    code: z.string().min(1),
    name: z.string().min(1),
    venue: z.string().min(1),
    category: z.string().min(1),
    startsAt: z.coerce.date(),
    ticketPrice: z.number().int().min(0),
    seatsAvailable: z.number().int().min(0),
});