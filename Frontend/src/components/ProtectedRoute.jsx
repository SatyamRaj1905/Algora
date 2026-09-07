import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../hooks/useRouter";
import { Spinner } from "./ui";

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, loading, isAdmin } = useAuth();
    const canOpen = user && (!adminOnly || isAdmin);

    useEffect(() => {
        if (!loading && !canOpen) {
            const destination = adminOnly ? "/admin/signin" : "/signin";
            navigate(`${destination}?next=${encodeURIComponent(window.location.pathname)}`, { replace: true });
        }
    }, [loading, canOpen, adminOnly]);

    if (loading || !canOpen) {
        return (
            <div className="grid min-h-[55vh] place-items-center">
                <Spinner label="Checking access" />
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
