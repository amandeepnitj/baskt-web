const BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";
const TOKEN_KEY = "baskt_token";

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(path, { method = "GET", body } = {}) {
    const headers = {};
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    let payload;
    if (body instanceof FormData) {
        payload = body; // let the browser set multipart boundary
    } else if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(body);
    }

    let res;
    try {
        res = await fetch(BASE + path, { method, headers, body: payload });
    } catch {
        throw new ApiError(0, "Could not reach the server. Is the backend running?");
    }

    if (res.status === 401) {
        setToken(null);
        window.location.assign("/login");
        throw new ApiError(401, "Session expired");
    }

    const text = await res.text();
    const data = text ? safeJson(text) : null;

    if (!res.ok) {
        const message = data?.error || `Request failed (${res.status})`;
        throw new ApiError(res.status, message);
    }
    return data;
}

function safeJson(text) {
    try { return JSON.parse(text); } catch { return null; }
}