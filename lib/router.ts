import { Category } from "./gemini";

/**
 * Route a classified request to the appropriate action.
 * Returns a description of the action taken and the priority level.
 */
export function routeRequest(
    category: Category,
    customerId: string,
    bookingId?: string
): { action: string; priority: string } {
    switch (category) {
        case "EXTENSION":
            return {
                action: `Extension request logged for customer ${customerId}${bookingId ? ` (booking ${bookingId})` : ""}. Operator notification sent.`,
                priority: "STANDARD",
            };

        case "CANCELLATION":
            return {
                action: `Cancellation request logged as standard for customer ${customerId}${bookingId ? ` (booking ${bookingId})` : ""}. Added to processing queue.`,
                priority: "STANDARD",
            };

        case "DAMAGE_REPORT":
            return {
                action: `⚠️ HIGH PRIORITY: Damage report from customer ${customerId}${bookingId ? ` (booking ${bookingId})` : ""}. Alert sent to fleet management and insurance team.`,
                priority: "HIGH",
            };

        case "PRICE_INQUIRY":
            return {
                action: `Price inquiry from customer ${customerId}. Automatic pricing response prepared.`,
                priority: "LOW",
            };

        case "OTHER":
        default:
            return {
                action: `Unclassified request from customer ${customerId} routed to fallback queue for manual review.`,
                priority: "STANDARD",
            };
    }
}
