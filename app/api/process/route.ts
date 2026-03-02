import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { classifyRequest } from "@/lib/gemini";
import { routeRequest } from "@/lib/router";
import { ProcessRequestSchema, sanitizeInput } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
    try {
        // 1. Parse and validate input
        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const validation = ProcessRequestSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    error: "Validation failed",
                    details: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { message, customerId, bookingId } = validation.data;

        // 2. Check rate limit
        const rateLimit = checkRateLimit(customerId, {
            maxRequests: 10,
            windowMs: 60_000,
        });

        if (!rateLimit.allowed) {
            return NextResponse.json(
                {
                    error: "Too many requests",
                    retryAfter: rateLimit.resetAt.toISOString(),
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": Math.ceil(
                            (rateLimit.resetAt.getTime() - Date.now()) / 1000
                        ).toString(),
                        "X-RateLimit-Remaining": "0",
                    },
                }
            );
        }

        // 3. Sanitize input
        const sanitizedMessage = sanitizeInput(message);

        // 4. Classify with Gemini AI
        let classification;
        try {
            classification = await classifyRequest(message); // Send original text to AI
        } catch (error: unknown) {
            const err = error as { message?: string };
            console.error("AI classification failed:", err.message);
            return NextResponse.json(
                {
                    error: "AI classification failed",
                    message: "The AI service is temporarily unavailable. Please try again later.",
                },
                { status: 503 }
            );
        }

        // 5. Route based on category
        const routing = routeRequest(classification.category, customerId, bookingId);

        // 6. Save to database
        const logEntry = await prisma.requestLog.create({
            data: {
                customerId,
                bookingId: bookingId || null,
                message: sanitizedMessage,
                category: classification.category,
                confidence: classification.confidence,
                priority: routing.priority,
                action: routing.action,
                aiResponse: JSON.stringify(classification),
            },
        });

        // 7. Return response
        return NextResponse.json(
            {
                id: logEntry.id,
                category: classification.category,
                confidence: classification.confidence,
                summary: classification.summary,
                suggestedAction: classification.suggestedAction,
                action: routing.action,
                priority: routing.priority,
                processedAt: logEntry.createdAt.toISOString(),
            },
            {
                status: 200,
                headers: {
                    "X-RateLimit-Remaining": rateLimit.remaining.toString(),
                },
            }
        );
    } catch (error: unknown) {
        const err = error as { message?: string };
        console.error("Unhandled error in /api/process:", err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
