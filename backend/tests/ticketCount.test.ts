import { describe, it, expect } from "vitest";
import { isValidTicketCount } from "../src/ticketCount.js";

describe("ticket count", () => {
    it("rejects zero tickets", () => {
        expect(isValidTicketCount(0, 10)).toBe(false);
    });
    it("rejects a fraction of a ticket", () => {
        expect(isValidTicketCount(1.5, 10)).toBe(false);
    });
    it("rejects more tickets than seats available", () => {
        expect(isValidTicketCount(11, 10)).toBe(false);
    });
});