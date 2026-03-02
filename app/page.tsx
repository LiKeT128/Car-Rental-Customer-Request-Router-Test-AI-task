"use client";

import { useState, useCallback } from "react";
import ProcessForm from "@/components/ProcessForm";
import HistoryTable from "@/components/HistoryTable";

export default function Home() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [activeCustomerId, setActiveCustomerId] = useState("");

    const handleSuccess = useCallback(() => {
        setRefreshKey((k) => k + 1);
    }, []);

    return (
        <main className="container">
            <header className="hero">
                <div className="hero-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                    </svg>
                </div>
                <h1>AI Customer Request Router</h1>
                <p className="hero-subtitle">
                    Powered by Google Gemini — automatically classify and route car rental customer requests
                </p>
            </header>

            <div className="main-grid">
                <section className="card">
                    <div className="card-header">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 2L11 13" />
                            <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                        </svg>
                        <h2>Submit Request</h2>
                    </div>
                    <ProcessForm
                        onSuccess={(result) => {
                            setActiveCustomerId(result.id ? result.id.split("-")[0] : "");
                            // Use the customerId from the form — we get it via the input
                            const customerInput = document.getElementById("customerId") as HTMLInputElement;
                            if (customerInput) {
                                setActiveCustomerId(customerInput.value.trim());
                            }
                            handleSuccess();
                        }}
                    />
                </section>

                <section className="card">
                    <div className="card-header">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h2>Request History</h2>
                    </div>

                    <div className="history-filter">
                        <label htmlFor="historyCustomerId">Customer ID:</label>
                        <input
                            id="historyCustomerId"
                            type="text"
                            value={activeCustomerId}
                            onChange={(e) => setActiveCustomerId(e.target.value)}
                            placeholder="Enter Customer ID to filter"
                        />
                    </div>

                    <HistoryTable userId={activeCustomerId} refreshKey={refreshKey} />
                </section>
            </div>

            <footer className="footer">
                <p>
                    AI Workflow Integration — Car Rental Customer Request Router
                    <span className="footer-sep">•</span>
                    Built with Next.js 15 + Google Gemini + Prisma
                </p>
            </footer>
        </main>
    );
}
