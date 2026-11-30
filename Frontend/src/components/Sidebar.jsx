
import { useState } from "react";
import {
    LayoutDashboard,
    Server,
    Zap,
    Download,
    History,
    Settings,
    Activity,
    X
} from "lucide-react";

const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
    { name: "Servers", icon: Server, id: "servers" },
    { name: "Power Control", icon: Zap, id: "power-control" },
    { name: "Firmware Update", icon: Download, id: "firmware-update" },
    { name: "Operations", icon: History, id: "operations" },
    { name: "Settings", icon: Settings, id: "settings" }
];

function Sidebar({ isOpen, onClose, connection }) {
    const [activeSection, setActiveSection] = useState("dashboard");

    const navigateTo = (id) => {
        setActiveSection(id);
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        onClose();
    };

    return (
        <>
            <button
                type="button"
                className={`sidebar-backdrop ${isOpen ? "is-visible" : ""}`}
                aria-label="Close navigation menu"
                onClick={onClose}
                tabIndex={isOpen ? 0 : -1}
            />
            <aside className={`sidebar ${isOpen ? "is-open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="brand-mark"><Activity size={21} strokeWidth={2.5} /></div>
                    <div>
                        <strong>RedfishHub</strong>
                        <span>SERVER MANAGEMENT</span>
                    </div>
                    <button
                        type="button"
                        className="sidebar-close"
                        aria-label="Close navigation menu"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <p className="menu-label">WORKSPACE</p>

                <nav className="sidebar-menu" aria-label="Main navigation">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                className={`sidebar-link ${activeSection === item.id ? "active" : ""}`}
                                aria-current={activeSection === item.id ? "page" : undefined}
                                onClick={() => navigateTo(item.id)}
                            >
                                <Icon size={18} strokeWidth={1.8} />
                                <span>{item.name}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="sidebar-spacer" />
                <div className="sidebar-service">
                    <span className={`online-indicator ${connection === "Connected" ? "is-connected" : connection === "Disconnected" ? "is-disconnected" : "is-checking"}`} />
                    <div>
                        <strong>Service status</strong>
                        <span>{connection || "Checking..."}</span>
                    </div>
                </div>
                <div className="sidebar-footer">
                    <span>RedfishHub</span>
                    <span>Infrastructure console</span>
                </div>
            </aside>
        </>
    );
}

export default Sidebar;
