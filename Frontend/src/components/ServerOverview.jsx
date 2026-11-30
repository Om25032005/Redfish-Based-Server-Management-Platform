
import { useEffect, useState } from "react";
import { Server, RefreshCw, Cpu, Power, CircleCheck, AlertTriangle } from "lucide-react";
import { getManagedServers } from "../services/api";

const getHealthClass = (value) => {
    const health = value?.toLowerCase();
    if (health === "ok" || health === "enabled" || health === "connected" || health === "on") return "is-good";
    if (health === "off") return "is-neutral";
    if (health === "warning" || health === "starting" || health === "running") return "is-warning";
    if (health === "critical" || health === "failed" || health === "disabled") return "is-bad";
    return "is-neutral";
};

function ServerOverview() {
    const [servers, setServers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshServers = async () => {
        setLoading(true);
        setError("");
        try {
            setServers(await getManagedServers());
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to retrieve server information"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getManagedServers()
            .then(setServers)
            .catch((err) => {
                setError(
                    err.response?.data?.detail ||
                    err.message ||
                    "Unable to retrieve server information"
                );
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <section className="server-section">
            <div className="section-header">
                <div>
                    <h2>Managed Servers</h2>
                    <p>Live system inventory and health information</p>
                </div>
                <button
                    type="button"
                    className="refresh-button"
                    onClick={refreshServers}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? "spin" : ""} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="server-grid" aria-label="Loading servers">
                    {[1, 2].map((item) => (
                        <div className="server-card skeleton-card" key={item}>
                            <span className="skeleton-line skeleton-short" />
                            <span className="skeleton-line" />
                            <span className="skeleton-line skeleton-medium" />
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div className="state-panel state-error" role="alert">
                    <AlertTriangle size={20} />
                    <div><strong>Unable to load servers</strong><p>{error}</p></div>
                    <button type="button" className="button button-secondary" onClick={refreshServers}>Try again</button>
                </div>
            ) : (
                <div className="server-grid">
                    {servers.length === 0 ? (
                        <div className="empty-state">
                            <Server size={25} />
                            <strong>No managed servers found</strong>
                            <p>Systems returned by the Redfish service will appear here.</p>
                        </div>
                ) : (
                    servers.map((server) => (
                        <div
                            className="server-card"
                            key={server.Id}
                        >
                            <div className="server-card-header">
                                <span className="server-icon"><Server size={20} /></span>
                                <span className={`status-pill ${getHealthClass(server.Status?.Health)}`}>
                                    <span className="status-dot" />
                                    {server.Status?.Health || "Unknown"}
                                </span>
                            </div>

                            <h3>{server.Name || server.Id || "Unnamed server"}</h3>
                            <p className="server-id">ID: <code>{server.Id || "Unknown"}</code></p>
                            <div className="server-details">
                                <div className="server-detail">
                                    <span><Power size={15} /> Power state</span>
                                    <span className={`status-pill ${getHealthClass(server.PowerState)}`}>
                                        <span className="status-dot" />
                                        {server.PowerState || "Unknown"}
                                    </span>
                                </div>
                                <div className="server-detail">
                                    <span><Cpu size={15} /> Model</span>
                                    <strong>{server.Model || "Not available"}</strong>
                                </div>
                                <div className="server-detail">
                                    <span><CircleCheck size={15} /> System state</span>
                                    <strong>{server.Status?.State || "Unknown"}</strong>
                                </div>
                            </div>
                        </div>
                    ))
                )}
                </div>
            )}
        </section>
    );
}

export default ServerOverview;
