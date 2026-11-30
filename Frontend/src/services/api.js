
import axios from "axios";

const API = axios.create({
    baseURL: "http://127.0.0.1:8001",
    headers: {
        "Content-Type": "application/json",
        "X-Role": "Admin"
    }
});

export const setUserRole = (role) => {
    API.defaults.headers.common["X-Role"] = role;
};

export const getManagedServers = async () => {
    const response = await API.get("/api/servers");
    const members = response.data.Members || [];

    return Promise.all(
        members.map(async (member) => {
            const systemId = member["@odata.id"]?.split("/").pop();
            if (!systemId) {
                throw new Error("A server entry is missing its Redfish identifier.");
            }

            const detail = await API.get(`/api/servers/${systemId}`);
            return detail.data;
        })
    );
};

export default API;
