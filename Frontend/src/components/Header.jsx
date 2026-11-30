
import { Bell, Menu, UserRound } from "lucide-react";

function Header({ role, menuOpen, onMenuToggle }) {
    return (
        <header className="header">
            <div className="header-leading">
                <button
                    type="button"
                    className="mobile-menu-button"
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={menuOpen}
                    onClick={onMenuToggle}
                >
                    <Menu size={21} />
                </button>
                <div>
                    <div className="breadcrumbs">
                        <span>Workspace</span>
                        <span aria-hidden="true">/</span>
                        <strong>Overview</strong>
                    </div>
                    <h2>Dashboard Overview</h2>
                </div>
            </div>

            <div className="header-actions">
                <button type="button" className="icon-button" aria-label="Notifications">
                    <Bell size={19} />
                </button>
                <div className="user-profile">
                    <div className="avatar"><UserRound size={18} /></div>
                    <div>
                        <strong>Demo User</strong>
                        <small>{role}</small>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
