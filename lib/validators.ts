import { z } from "zod";

/**
 * Validation schema for POST /api/process
 */
export const ProcessRequestSchema = z.object({
    message: z
        .string()
        .min(1, "Message is required")
        .max(5000, "Message must be under 5000 characters"),
    customerId: z
        .string()
        .min(1, "Customer ID is required")
        .max(100, "Customer ID must be under 100 characters"),
    bookingId: z
        .string()
        .max(100, "Booking ID must be under 100 characters")
        .optional(),
});

export type ProcessRequest = z.infer<typeof ProcessRequestSchema>;

/**
 * Validation schema for GET /api/history/:userId query params
 */
export const HistoryQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type HistoryQuery = z.infer<typeof HistoryQuerySchema>;

/**
 * Sanitize text input — escape HTML to prevent XSS
 */
export function sanitizeInput(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;");
}
