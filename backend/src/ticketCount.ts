export function isValidTicketCount(tickets: number, seatsAvailable: number): boolean {
    return Number.isInteger(tickets) && tickets >= 1 && tickets <= seatsAvailable;
}