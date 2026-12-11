import { describe, it, expect } from "vitest";
import { isValidTicketCount } from "../src/ticketCount.js";

describe("ticket count", () => {
    it("rejects zero tickets", () => {
        expect(isValidTicketCount(0, 10)).toBe(false);
    });
});