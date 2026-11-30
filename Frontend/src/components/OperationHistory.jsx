
import { useEffect, useState } from "react";
import { RefreshCw, AlertTriangle, ClipboardList } from "lucide-react";
import API from "../services/api";

const getStatusClass = (status) => {
    const value = status?.toLowerCase();
    if (value === "submitted" || value === "completed" || value === "success") return "is-good";
    if (value === "running" || value === "pending" || value === "in progress") return "is-warning";
    if (value === "failed" || value === "error") return "is-bad";
    return "is-neutral";
};

function OperationHistory() {
    const [operations, setOperations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchOperations = async () => {
        try {
            const response = await API.get("/api/operations");
            setOperations(response.data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load operation history."
            );
        } finally {
            setLoading(false);
        }
    };

    const refreshOperations = () => {
        setLoading(true);
        setError("");
        fetchOperations();
    };

    useEffect(() => {
        API.get("/api/operations")
            .then((response) => setOperations(response.data))
            .catch((err) => {
                setError(
                    err.response?.data?.detail ||
                    "Unable to load operation history."
                );
            })
            .finally(() => setLoading(false));
    }, []);

    const formatDate = (value) => {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleString();
    };

    return (
        <section className="operations-section">
            <div className="section-header">
                <div>
                    <h2>Operations History</h2>
                    <p>Track submitted Redfish operations</p>
                </div>

                <button
                    type="button"
                    className="refresh-button"
                    onClick={refreshOperations}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? "spin" : ""} />
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="operations-card loading-state" role="status">
                    <span className="spinner" />
                    <span>Loading operation history…</span>
                </div>
            ) : error ? (
                <div className="state-panel state-error" role="alert">
                    <AlertTriangle size={20} />
                    <div><strong>Unable to load operation history</strong><p>{error}</p></div>
                    <button type="button" className="button button-secondary" onClick={refreshOperations}>Try again</button>
                </div>
            ) : (
                <div className="operations-card">
                    {operations.length === 0 ? (
                        <div className="empty-state">
                            <ClipboardList size={25} />
                            <strong>No operations yet</strong>
                            <p>Submitted power and firmware operations will appear here.</p>
                        </div>
                    ) : (
                        <div className="operations-table-wrapper">
                            <table className="operations-table">
                                <thead>
                                    <tr>
                                        <th>Operation</th>
                                        <th>Server</th>
                                        <th>Operation ID</th>
                                        <th>Status</th>
                                        <th>Started At</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {operations.map((operation) => (
                                        <tr key={operation.operation_id}>
                                            <td>{operation.operation}</td>
                                            <td>{operation.system_id}</td>
                                            <td className="operation-id">
                                                <code title={operation.operation_id}>{operation.operation_id}</code>
                                            </td>
                                            <td>
                                                <span className={`status-pill ${getStatusClass(operation.status)}`}>
                                                    <span className="status-dot" />
                                                    {operation.status || "Unknown"}
                                                </span>
                                            </td>
                                            <td>{formatDate(operation.started_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default OperationHistory;
