
import { useEffect, useState } from "react";

import {
    Power,
    RotateCw,
    RefreshCw,
    Server,
    AlertTriangle,
    CheckCircle2,
    LoaderCircle
} from "lucide-react";

import API, { getManagedServers } from "../services/api";

function PowerControl({ role }) {

    const [servers, setServers] = useState([]);
    const [selectedServer, setSelectedServer] = useState("");
    const [loading, setLoading] = useState(false);
    const [serversLoading, setServersLoading] = useState(true);
    const [message, setMessage] = useState(null);

    const canControlPower =
        role === "Admin" || role === "Operator";

    useEffect(() => {
        getManagedServers()
            .then((details) => {
                setServers(details);

                if (details.length > 0) {
                    setSelectedServer((current) =>
                        details.some((server) => server.Id === current)
                            ? current
                            : details[0].Id
                    );
                }
            })
            .catch((error) => {
                setMessage({
                    type: "error",
                    text: error.response?.data?.detail || "Unable to load servers."
                });
            })
            .finally(() => setServersLoading(false));
    }, []);

    const executePowerAction = async (action) => {

        if (!canControlPower) {
            setMessage({
                type: "error",
                text: "Your role does not allow power operations."
            });
            return;
        }

        if (!selectedServer) {
            setMessage({
                type: "error",
                text: "Please select a server."
            });
            return;
        }

        const selected = servers.find((server) => server.Id === selectedServer);
        const confirmation = window.confirm(
            `Are you sure you want to perform ${action.replaceAll("_", " ")} on ${selected?.Name || selectedServer}?`
        );

        if (!confirmation) return;

        try {
            setLoading(true);
            setMessage(null);

            const response = await API.post(
                `/api/servers/${selectedServer}/power`,
                { action }
            );

            setMessage({
                type: "success",
                text: `${action.replaceAll("_", " ")} submitted successfully. Operation ID: ${response.data.operation_id}`
            });

        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error.response?.data?.detail ||
                    "Power operation failed."
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="power-section">

            <div className="section-header">
                <div>
                    <h2>Power Control</h2>
                    <p>
                        Manage server power operations through Redfish
                    </p>
                </div>
            </div>

            <div className="power-card">
                <div className="power-control-layout">
                    <div className="power-server-column">
                        <label htmlFor="server-select">Select server</label>
                        <select
                            id="server-select"
                            value={selectedServer}
                            onChange={(event) => setSelectedServer(event.target.value)}
                            disabled={serversLoading || servers.length === 0 || loading}
                        >
                            {servers.length === 0 && <option value="">No servers available</option>}
                            {servers.map((server) => (
                                <option key={server.Id} value={server.Id}>
                                    {server.Name || server.Id} ({server.Id})
                                </option>
                            ))}
                        </select>

                        <div className="selected-server">
                            <span className="server-icon"><Server size={19} /></span>
                            <div>
                                <strong>{servers.find((server) => server.Id === selectedServer)?.Name || "No server selected"}</strong>
                                <span>
                                    {selectedServer ? `System ID · ${selectedServer}` : "Choose a system to continue"}
                                </span>
                            </div>
                        </div>
                        <div className="power-safety-note">
                            <AlertTriangle size={17} />
                            <span>Power actions may interrupt active workloads. Confirm each operation before it is sent.</span>
                        </div>
                    </div>
                    <div className="power-actions-column">
                        <div className="power-actions-heading">
                            <div>
                                <h3>Power operations</h3>
                                <p>Select an action to manage the selected system.</p>
                            </div>
                            {loading && <span className="loading-label"><LoaderCircle size={16} className="spin" /> Processing</span>}
                        </div>
                        <div className="power-buttons">
                    <button
                        type="button"
                        className="button button-primary"
                        onClick={() => executePowerAction("on")}
                        disabled={loading || serversLoading || !canControlPower || !selectedServer}
                    >
                        <Power size={17} />
                        Power On
                    </button>

                    <button
                        type="button"
                        className="button button-danger"
                        onClick={() => executePowerAction("off")}
                        disabled={loading || serversLoading || !canControlPower || !selectedServer}
                    >
                        <Power size={17} />
                        Force Off
                    </button>

                    <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => executePowerAction("restart")}
                        disabled={loading || serversLoading || !canControlPower || !selectedServer}
                    >
                        <RotateCw size={17} />
                        Restart
                    </button>

                    <button
                        type="button"
                        className="button button-secondary"
                        onClick={() =>
                            executePowerAction("graceful_shutdown")
                        }
                        disabled={loading || serversLoading || !canControlPower || !selectedServer}
                    >
                        <Power size={17} />
                        Graceful Shutdown
                    </button>

                    <button
                        type="button"
                        className="button button-secondary"
                        onClick={() =>
                            executePowerAction("graceful_restart")
                        }
                        disabled={loading || serversLoading || !canControlPower || !selectedServer}
                    >
                        <RefreshCw size={17} />
                        Graceful Restart
                    </button>
                        </div>
                    </div>
                </div>
                {!canControlPower && (
                    <p className="permission-message">
                        Viewer role: power operations are disabled. You can still inspect the selected server.
                    </p>
                )}
                {message && (
                    <div className={`operation-message ${message.type}`} role={message.type === "error" ? "alert" : "status"} aria-live="polite">
                        {message.type === "success" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                        {message.text}
                    </div>
                )}
            </div>
        </section>
    );
}

export default PowerControl;
