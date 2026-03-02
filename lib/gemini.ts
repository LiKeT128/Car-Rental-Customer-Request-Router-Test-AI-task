import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `You are a customer request classifier for a car rental company.
Analyze the customer message and classify it into one of these categories:
- EXTENSION: Customer wants to extend their booking duration
- CANCELLATION: Customer wants to cancel their booking
- DAMAGE_REPORT: Customer is reporting damage to a vehicle
- PRICE_INQUIRY: Customer is asking about pricing or costs
- OTHER: Any other type of request

Return a JSON object with:
- category: one of EXTENSION, CANCELLATION, DAMAGE_REPORT, PRICE_INQUIRY, OTHER
- confidence: a number between 0 and 1 indicating your confidence
- summary: a brief one-sentence summary of the request
- suggestedAction: what action should be taken`;

const VALID_CATEGORIES = [
    "EXTENSION",
    "CANCELLATION",
    "DAMAGE_REPORT",
    "PRICE_INQUIRY",
    "OTHER",
] as const;

export type Category = (typeof VALID_CATEGORIES)[number];

export interface ClassificationResult {
    category: Category;
    confidence: number;
    summary: string;
    suggestedAction: string;
}

/**
 * Initialize the Gemini client using the new SDK
 */
function getClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    return new GoogleGenAI({ apiKey });
}

/**
 * Attempt to parse a JSON response from the AI, with fallback for malformed JSON.
 */
function parseAIResponse(text: string): ClassificationResult {
    // Try direct JSON parse first
    try {
        const parsed = JSON.parse(text);
        return validateAndNormalize(parsed);
    } catch {
        // Fallback: try to extract JSON from markdown code blocks
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[1].trim());
                return validateAndNormalize(parsed);
            } catch {
                // Fall through to default
            }
        }

        // Last resort: return OTHER with low confidence
        return {
            category: "OTHER",
            confidence: 0.1,
            summary: "Could not parse AI response",
            suggestedAction: "Manual review required",
        };
    }
}

function validateAndNormalize(parsed: Record<string, unknown>): ClassificationResult {
    const category = String(parsed.category || "OTHER").toUpperCase() as Category;
    return {
        category: VALID_CATEGORIES.includes(category) ? category : "OTHER",
        confidence: typeof parsed.confidence === "number"
            ? Math.min(1, Math.max(0, parsed.confidence))
            : 0.5,
        summary: String(parsed.summary || "No summary provided"),
        suggestedAction: String(parsed.suggestedAction || "Manual review required"),
    };
}

/**
 * Sleep helper for retry backoff
 */
function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Classify a customer request using Gemini AI with retry logic.
 * Uses the latest Gemini 3.1 Pro model.
 */
export async function classifyRequest(
    message: string
): Promise<ClassificationResult> {
    const client = getClient();
    const maxRetries = 3;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            const result = await client.models.generateContent({
                model: "gemini-2.5-pro",
                contents: [{ role: "user", parts: [{ text: `Classify query: "${message}"` }] }],
                config: {
                    systemInstruction: SYSTEM_PROMPT,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "object",
                        properties: {
                            category: {
                                type: "string",
                                enum: [...VALID_CATEGORIES],
                            },
                            confidence: { type: "number" },
                            summary: { type: "string" },
                            suggestedAction: { type: "string" },
                        },
                        required: ["category", "confidence", "summary", "suggestedAction"],
                    },
                },
            });

            const responseText = result.text;
            if (!responseText) {
                throw new Error("AI returned an empty response");
            }

            return parseAIResponse(responseText);
        } catch (error: any) {
            const isRateLimit = error.status === 429 || error.message?.includes("429");
            const isServerError = (error.status && error.status >= 500) || error.message?.includes("500");

            if ((isRateLimit || isServerError) && attempt < maxRetries - 1) {
                const backoffMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
                console.warn(
                    `Gemini API error (attempt ${attempt + 1}/${maxRetries}): ${error.message}. Retrying in ${Math.round(backoffMs)}ms...`
                );
                await sleep(backoffMs);
                continue;
            }

            console.error("Detailed Gemini Error:", error);
            throw new Error(
                `Gemini API request failed after ${attempt + 1} attempts: ${error.message || "Unknown error"}`
            );
        }
    }

    throw new Error("Gemini API request failed: max retries exceeded");
}
