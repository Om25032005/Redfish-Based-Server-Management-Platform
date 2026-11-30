
import { useEffect, useState } from "react";

import {
    Upload,
    FileCode,
    AlertCircle,
    CheckCircle2,
    LoaderCircle
} from "lucide-react";

import API from "../services/api";

function FirmwareUpdate({ role }) {

    const [imageUri, setImageUri] = useState("");
    const [protocol, setProtocol] = useState("HTTP");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [serviceEnabled, setServiceEnabled] = useState(null);
    const [serviceLoading, setServiceLoading] = useState(true);

    const isAdmin = role === "Admin";

    useEffect(() => {
        API.get("/api/firmware")
            .then((response) => setServiceEnabled(Boolean(response.data.ServiceEnabled)))
            .catch(() => setServiceEnabled(null))
            .finally(() => setServiceLoading(false));
    }, []);

    const submitUpdate = async (event) => {

        event.preventDefault();

        if (!isAdmin) {
            setMessage({
                type: "error",
                text: "Only Admin users can submit firmware updates."
            });
            return;
        }

        if (!imageUri.trim()) {
            setMessage({
                type: "error",
                text: "Please enter a firmware image URI."
            });
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to submit this firmware update?"
        );

        if (!confirmed) return;

        try {
            setLoading(true);
            setMessage(null);

            const response = await API.post(
                "/api/firmware/update",
                {
                    image_uri: imageUri.trim(),
                    transfer_protocol: protocol
                }
            );

            setMessage({
                type: "success",
                text: `Firmware update submitted successfully. Operation ID: ${response.data.operation_id}`
            });

        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error.response?.data?.detail ||
                    "Firmware update request failed."
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="firmware-section">

            <div className="section-header">
                <div>
                    <h2>Firmware Update</h2>
                    <p>
                        Submit firmware updates through Redfish UpdateService
                    </p>
                </div>
            </div>

            <div className="firmware-card">
                <div className="firmware-info">
                    <span className="firmware-icon"><FileCode size={22} /></span>
                    <div>
                        <h3>Firmware Update Service</h3>
                        <p>Submit an image URI to the Redfish UpdateService.</p>
                    </div>
                    <span className={`status-pill ${serviceEnabled === true ? "is-good" : serviceEnabled === false ? "is-bad" : "is-neutral"}`}>
                        <span className="status-dot" />
                        {serviceLoading ? "Checking" : serviceEnabled === true ? "Enabled" : serviceEnabled === false ? "Disabled" : "Unknown"}
                    </span>
                </div>
                <form onSubmit={submitUpdate}>
                    <label htmlFor="image-uri">
                        Firmware Image URI
                    </label>

                    <input
                        id="image-uri"
                        type="url"
                        placeholder="http://example.com/firmware.bin"
                        value={imageUri}
                        onChange={(event) =>
                            setImageUri(event.target.value)
                        }
                        disabled={!isAdmin || loading}
                        required
                    />

                    <label htmlFor="transfer-protocol">
                        Transfer Protocol
                    </label>

                    <select
                        id="transfer-protocol"
                        value={protocol}
                        onChange={(event) =>
                            setProtocol(event.target.value)
                        }
                        disabled={!isAdmin || loading}
                    >
                        <option value="HTTP">HTTP</option>
                        <option value="HTTPS">HTTPS</option>
                        <option value="FTP">FTP</option>
                        <option value="SFTP">SFTP</option>
                        <option value="SCP">SCP</option>
                        <option value="TFTP">TFTP</option>
                    </select>

                    <button
                        className="button button-primary firmware-submit"
                        type="submit"
                        disabled={!isAdmin || loading}
                    >
                        {loading ? <LoaderCircle size={17} className="spin" /> : <Upload size={17} />}
                        {loading ? "Submitting update..." : "Submit firmware update"}
                    </button>
                </form>

                {!isAdmin && (
                    <p className="permission-message">
                        {role} role: firmware updates are restricted to Admin users.
                    </p>
                )}

                <div className="firmware-warning">
                    <AlertCircle size={18} />
                    <span>
                        Only submit trusted firmware images. Updating firmware may affect server availability.
                    </span>
                </div>

                {message && (
                    <div className={`operation-message ${message.type}`} role={message.type === "error" ? "alert" : "status"} aria-live="polite">
                        {message.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                        {message.text}
                    </div>
                )}
            </div>
        </section>
    );
}

export default FirmwareUpdate;
