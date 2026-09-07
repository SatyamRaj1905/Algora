import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshSession = async () => {
        try {
            const data = await apiRequest("/user/me");
            setUser(data.user);
            return data;
        } catch (error) {
            if (error.status === 401) {
                setUser(null);
                return null;
            }

            throw error;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshSession().catch(() => setLoading(false));
    }, []);

    const login = async (credentials, requiredRole) => {
        const data = await apiRequest("/user/login", {
            method: "POST",
            body: JSON.stringify(credentials),
        });

        if (requiredRole && data.user.role !== requiredRole) {
            await apiRequest("/user/logout", { method: "POST" });
            setUser(null);
            throw new Error("This account does not have admin access.");
        }

        setUser(data.user);
        return data.user;
    };

    const register = async (account) => {
        const data = await apiRequest("/user/register", {
            method: "POST",
            body: JSON.stringify(account),
        });
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        try {
            await apiRequest("/user/logout", { method: "POST" });
        } catch (error) {
            // A missing or expired cookie already means the local session is over.
            if (error.status !== 401) {
                console.warn("The server could not record logout:", error.message);
            }
        } finally {
            setUser(null);
        }
    };

    const value = useMemo(() => ({
        user,
        loading,
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
        refreshSession,
    }), [user, loading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider.");
    }

    return context;
};
