
import { useEffect, useState } from "react";
import {
    Server,
    Activity,
    Download,
    Zap
} from "lucide-react";
import API from "../services/api";

function DashboardStats() {
    const [stats, setStats] = useState({
        servers: 0,
        operations: 0,
        firmware: "Checking...",
        connection: "Checking..."
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.allSettled([
            API.get("/api/servers"),
            API.get("/api/operations"),
            API.get("/api/health"),
            API.get("/api/firmware")
        ]).then((responses) => {
            setStats({
                servers: responses[0].status === "fulfilled"
                    ? (responses[0].value.data.Members?.length ?? 0)
                    : "Unavailable",
                operations: responses[1].status === "fulfilled"
                    ? (responses[1].value.data.length ?? 0)
                    : "Unavailable",
                connection: responses[2].status === "fulfilled"
                    ? (responses[2].value.data.redfish || "Unknown")
                    : "Disconnected",
                firmware: responses[3].status === "fulfilled"
                    ? (responses[3].value.data.ServiceEnabled ? "Online" : "Offline")
                    : "Unavailable"
            });
        }).finally(() => setLoading(false));
    }, []);

    const cards = [
        {
            title: "Total Servers",
            value: loading ? "..." : stats.servers,
            description: "Systems managed by Redfish",
            icon: Server,
            tone: "blue",
            status: "Inventory"
        },
        {
            title: "Operations",
            value: loading ? "..." : stats.operations,
            description: "Tracked Redfish requests",
            icon: Zap,
            tone: "violet",
            status: "Activity"
        },
        {
            title: "Firmware Service",
            value: loading ? "..." : stats.firmware,
            description: "Redfish UpdateService",
            icon: Download,
            tone: "amber",
            status: stats.firmware
        },
        {
            title: "Redfish Connection",
            value: loading ? "..." : stats.connection,
            description: "Service health check",
            icon: Activity,
            tone: "green",
            status: stats.connection
        }
    ];

    return (
        <div className="stats-grid" aria-label="Infrastructure summary">
            {cards.map((card) => {
                const Icon = card.icon;
                const statusValue = String(card.status).toLowerCase();
                const stateClass = statusValue.includes("online") || statusValue.includes("connected")
                    ? "is-good"
                    : statusValue.includes("offline") || statusValue.includes("disconnected")
                        ? "is-bad"
                        : statusValue.includes("unavailable")
                            ? "is-neutral"
                            : "is-neutral";

                return (
                    <article className={`stat-card stat-${card.tone}`} key={card.title}>
                        <div className="stat-card-top">
                            <span className="stat-icon"><Icon size={19} strokeWidth={1.9} /></span>
                            <span className="stat-category">{card.status === "Inventory" || card.status === "Activity" ? card.status : (
                                <span className={`inline-status ${stateClass}`}>
                                    <span className="status-dot" />
                                    {card.status}
                                </span>
                            )}</span>
                        </div>
                        <p className="stat-title">{card.title}</p>
                        <strong className="stat-value">{card.value}</strong>
                        <p>{card.description}</p>
                    </article>
                );
            })}
        </div>
    );
}

export default DashboardStats;
