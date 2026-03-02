import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { HistoryQuerySchema } from "@/lib/validators";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    try {
        const { userId } = await params;

        if (!userId || userId.trim().length === 0) {
            return NextResponse.json(
                { error: "User ID is required" },
                { status: 400 }
            );
        }

        // Parse query params
        const searchParams = request.nextUrl.searchParams;
        const queryValidation = HistoryQuerySchema.safeParse({
            page: searchParams.get("page") ?? 1,
            limit: searchParams.get("limit") ?? 10,
        });

        if (!queryValidation.success) {
            return NextResponse.json(
                {
                    error: "Invalid query parameters",
                    details: queryValidation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { page, limit } = queryValidation.data;
        const skip = (page - 1) * limit;

        // Fetch data and total count in parallel
        const [data, total] = await Promise.all([
            prisma.requestLog.findMany({
                where: { customerId: userId },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
                select: {
                    id: true,
                    customerId: true,
                    bookingId: true,
                    message: true,
                    category: true,
                    confidence: true,
                    priority: true,
                    action: true,
                    createdAt: true,
                },
            }),
            prisma.requestLog.count({
                where: { customerId: userId },
            }),
        ]);

        return NextResponse.json({
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error: unknown) {
        const err = error as { message?: string };
        console.error("Error fetching history:", err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
