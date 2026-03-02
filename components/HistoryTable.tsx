"use client";

import { useState, useEffect, useCallback } from "react";

interface HistoryEntry {
    id: string;
    customerId: string;
    bookingId: string | null;
    message: string;
    category: string;
    confidence: number;
    priority: string;
    action: string;
    createdAt: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

interface HistoryTableProps {
    userId: string;
    refreshKey: number;
}

export default function HistoryTable({ userId, refreshKey }: HistoryTableProps) {
    const [data, setData] = useState<HistoryEntry[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchHistory = useCallback(async () => {
        if (!userId.trim()) {
            setData([]);
            setPagination(null);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const res = await fetch(
                `/api/history/${encodeURIComponent(userId.trim())}?page=${page}&limit=10`
            );
            const json = await res.json();

            if (!res.ok) {
                setError(json.error || "Failed to fetch history");
                return;
            }

            setData(json.data);
            setPagination(json.pagination);
        } catch {
            setError("Network error while fetching history");
        } finally {
            setLoading(false);
        }
    }, [userId, page, refreshKey]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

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

    if (!userId.trim()) {
        return (
            <div className="history-empty">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>Enter a Customer ID above to view request history</p>
            </div>
        );
    }

    return (
        <div className="history-section">
            {loading && <div className="loading-bar" />}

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

            {data.length === 0 && !loading && !error ? (
                <div className="history-empty">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <line x1="3" y1="9" x2="21" y2="9" />
                        <line x1="9" y1="21" x2="9" y2="9" />
                    </svg>
                    <p>No requests found for this customer</p>
                </div>
            ) : (
                <>
                    <div className="table-wrapper">
                        <table className="history-table">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Message</th>
                                    <th>Category</th>
                                    <th>Confidence</th>
                                    <th>Priority</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((entry) => (
                                    <tr key={entry.id} className="animate-row">
                                        <td className="time-cell">
                                            {new Date(entry.createdAt).toLocaleDateString()}<br />
                                            <small>{new Date(entry.createdAt).toLocaleTimeString()}</small>
                                        </td>
                                        <td className="message-cell" title={entry.message}>
                                            {entry.message.length > 80
                                                ? entry.message.substring(0, 80) + "..."
                                                : entry.message}
                                        </td>
                                        <td>
                                            <span
                                                className="badge badge-sm"
                                                style={{
                                                    backgroundColor: categoryColors[entry.category] || "var(--category-other)",
                                                }}
                                            >
                                                {entry.category}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="confidence-inline">
                                                {Math.round(entry.confidence * 100)}%
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className="badge badge-sm"
                                                style={{
                                                    backgroundColor: priorityColors[entry.priority] || "var(--priority-standard)",
                                                }}
                                            >
                                                {entry.priority}
                                            </span>
                                        </td>
                                        <td className="action-cell" title={entry.action}>
                                            {entry.action.length > 60
                                                ? entry.action.substring(0, 60) + "..."
                                                : entry.action}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {pagination && pagination.totalPages > 1 && (
                        <div className="pagination">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page <= 1 || loading}
                                className="pagination-btn"
                            >
                                ← Previous
                            </button>
                            <span className="pagination-info">
                                Page {pagination.page} of {pagination.totalPages}
                                <small> ({pagination.total} total)</small>
                            </span>
                            <button
                                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                                disabled={page >= pagination.totalPages || loading}
                                className="pagination-btn"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
