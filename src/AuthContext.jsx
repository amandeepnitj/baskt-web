import { createContext, useContext, useMemo, useState } from "react";
import { getToken, setToken } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setTokenState] = useState(getToken());

    const value = useMemo(() => ({
        token,
        login: (t) => { setToken(t); setTokenState(t); },
        logout: () => { setToken(null); setTokenState(null); },
    }), [token]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}

// Decode the role claim from the JWT payload (no verification client-side)
export function currentRole() {
    const t = getToken();
    if (!t) return null;
    try {
        const payload = JSON.parse(atob(t.split(".")[1]));
        return payload.role || null;
    } catch {
        return null;
    }
}