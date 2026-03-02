"use client";

import { useState } from "react";

interface ProcessResult {
    id: string;
    category: string;
    confidence: number;
    summary: string;
    suggestedAction: string;
    action: string;
    priority: string;
    processedAt: string;
}

interface ProcessFormProps {
    onSuccess: (result: ProcessResult) => void;
}

export default function ProcessForm({ onSuccess }: ProcessFormProps) {
    const [message, setMessage] = useState("");
    const [customerId, setCustomerId] = useState("");
    const [bookingId, setBookingId] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<ProcessResult | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch("/api/process", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: message.trim(),
                    customerId: customerId.trim(),
                    bookingId: bookingId.trim() || undefined,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                if (res.status === 429) {
                    setError(`Too many requests. Try again after ${new Date(data.retryAfter).toLocaleTimeString()}`);
                } else {
                    setError(data.error || data.message || "Something went wrong");
                }
                return;
            }

            setResult(data);
            onSuccess(data);
        } catch {
            setError("Network error. Please check your connection.");
        } finally {
            setLoading(false);
        }
    }

    const categoryColors: Record<string, string> = {
        EXTENSION: "var(--category-extension)",
        CANCELLATION: "var(--category-cancellation)",
        DAMAGE_REPORT: "var(--category-damage)",
        PRICE_INQUIRY: "var(--category-price)",
        OTHER: "var(--category-other)",
    };

    const priorityColors: Record<string, string> = {
        HIGH: "var(--priority-high)",
        STANDARD: "var(--priority-standard)",
        LOW: "var(--priority-low)",
    };

    return (
        <div>
            <form onSubmit={handleSubmit} className="process-form">
                <div className="form-group">
                    <label htmlFor="customerId">Customer ID *</label>
                    <input
                        id="customerId"
                        type="text"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        placeholder="e.g. CUST-123"
                        required
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="bookingId">Booking ID (optional)</label>
                    <input
                        id="bookingId"
                        type="text"
                        value={bookingId}
                        onChange={(e) => setBookingId(e.target.value)}
                        placeholder="e.g. B-456"
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="message">Customer Message *</label>
                    <textarea
                        id="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Enter the customer's message here...&#10;&#10;Example: Hi, I would like to extend my booking by 2 days. Is that possible?"
                        required
                        disabled={loading}
                        rows={5}
                    />
                </div>

                <button type="submit" disabled={loading} className="submit-btn">
                    {loading ? (
                        <>
                            <span className="spinner" />
                            Processing...
                        </>
                    ) : (
                        <>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 2L11 13" />
                                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                            </svg>
                            Classify Request
                        </>
                    )}
                </button>
            </form>

            {error && (
                <div className="error-card">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                    {error}
                </div>
            )}

            {result && (
                <div className="result-card animate-in">
                    <h3>Classification Result</h3>
                    <div className="result-grid">
                        <div className="result-item">
                            <span className="result-label">Category</span>
                            <span
                                className="badge"
                                style={{ backgroundColor: categoryColors[result.category] || "var(--category-other)" }}
                            >
                                {result.category}
                            </span>
                        </div>
                        <div className="result-item">
                            <span className="result-label">Priority</span>
                            <span
                                className="badge"
                                style={{ backgroundColor: priorityColors[result.priority] || "var(--priority-standard)" }}
                            >
                                {result.priority}
                            </span>
                        </div>
                        <div className="result-item">
                            <span className="result-label">Confidence</span>
                            <div className="confidence-bar">
                                <div
                                    className="confidence-fill"
                                    style={{ width: `${Math.round(result.confidence * 100)}%` }}
                                />
                                <span className="confidence-text">{Math.round(result.confidence * 100)}%</span>
                            </div>
                        </div>
                        <div className="result-item full-width">
                            <span className="result-label">Summary</span>
                            <p>{result.summary}</p>
                        </div>
                        <div className="result-item full-width">
                            <span className="result-label">Action Taken</span>
                            <p className="action-text">{result.action}</p>
                        </div>
                        <div className="result-item">
                            <span className="result-label">Processed At</span>
                            <span>{new Date(result.processedAt).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
