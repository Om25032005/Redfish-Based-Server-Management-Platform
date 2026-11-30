
import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ServerOverview from "./components/ServerOverview";
import PowerControl from "./components/PowerControl";
import FirmwareUpdate from "./components/FirmwareUpdate";
import OperationHistory from "./components/OperationHistory";
import DashboardStats from "./components/DashboardStats";
import API, { setUserRole } from "./services/api";

import "./App.css";

function App() {
    const [role, setRole] = useState("Admin");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [connection, setConnection] = useState("Checking...");

    useEffect(() => {
        API.get("/api/health")
            .then((response) => {
                setConnection(response.data.redfish || "Unknown");
            })
            .catch(() => {
                setConnection("Disconnected");
            });
    }, []);

    const handleRoleChange = (event) => {
        const selectedRole = event.target.value;

        setRole(selectedRole);
        setUserRole(selectedRole);
    };

    return (
        <div className="app-container">
            <Sidebar
                isOpen={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                connection={connection}
            />

            <main className="main-content">
                <Header
                    role={role}
                    menuOpen={mobileMenuOpen}
                    onMenuToggle={() => setMobileMenuOpen((open) => !open)}
                />

                <section
                    className="dashboard-content"
                    id="dashboard"
                >
                    <div className="dashboard-intro">
                        <div>
                            <p className="eyebrow">INFRASTRUCTURE OVERVIEW</p>
                            <h1>Welcome to RedfishHub</h1>
                            <p className="subtitle">
                                Monitor and manage your server infrastructure from one place.
                            </p>
                        </div>

                        <div className="role-selector">
                            <label htmlFor="user-role">Demo user role</label>
                            <select
                                id="user-role"
                                value={role}
                                onChange={handleRoleChange}
                            >
                                <option value="Admin">Admin</option>
                                <option value="Operator">Operator</option>
                                <option value="Viewer">Viewer</option>
                            </select>
                            <span className={`role-badge role-${role.toLowerCase()}`}>
                                {role} access
                            </span>
                        </div>
                    </div>

                    <DashboardStats />

                    <div id="servers">
                        <ServerOverview />
                    </div>

                    <div id="power-control">
                        <PowerControl role={role} />
                    </div>

                    <div id="firmware-update">
                        <FirmwareUpdate role={role} />
                    </div>

                    <div id="operations">
                        <OperationHistory />
                    </div>

                    <div id="settings" className="settings-section">
                        <div className="section-header">
                            <div>
                                <h2>Settings</h2>
                                <p>Application and service connection information</p>
                            </div>
                        </div>
                        <div className="settings-grid">
                            <div className="settings-item">
                                <span>Application</span>
                                <strong>RedfishHub</strong>
                            </div>
                            <div className="settings-item">
                                <span>Current role</span>
                                <strong>{role}</strong>
                            </div>
                            <div className="settings-item">
                                <span>Redfish service</span>
                                <strong className="settings-value">
                                    <span className={`status-dot ${connection === "Connected" ? "is-online" : connection === "Disconnected" ? "is-offline" : "is-unknown"}`} />
                                    {connection}
                                </strong>
                            </div>
                            <div className="settings-item">
                                <span>Backend API endpoint</span>
                                <strong className="endpoint-value">{API.defaults.baseURL}</strong>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default App;
