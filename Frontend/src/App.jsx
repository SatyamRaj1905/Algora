import BackendGate from "./components/BackendGate";
import SiteHeader from "./components/SiteHeader";
import AdminShell from "./components/AdminShell";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { useRouter } from "./hooks/useRouter";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import ProblemsPage from "./pages/ProblemsPage";
import ProblemWorkspacePage from "./pages/ProblemWorkspacePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import DashboardPage from "./pages/DashboardPage";
import SubmissionsPage from "./pages/SubmissionsPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminProblemsPage from "./pages/admin/AdminProblemsPage";
import ProblemFormPage from "./pages/admin/ProblemFormPage";
import AdminTeamPage from "./pages/admin/AdminTeamPage";

const getPublicPage = (pathname) => {
    if (pathname === "/") return <HomePage />;
    if (pathname === "/signin") return <AuthPage mode="signin" />;
    if (pathname === "/signup") return <AuthPage mode="signup" />;
    if (pathname === "/admin/signin") return <AuthPage mode="admin" />;
    if (pathname === "/problems") return <ProblemsPage />;
    if (pathname === "/leaderboard") return <LeaderboardPage />;
    if (pathname === "/dashboard") return <ProtectedRoute><DashboardPage /></ProtectedRoute>;
    if (pathname === "/submissions") return <ProtectedRoute><SubmissionsPage /></ProtectedRoute>;

    const problemMatch = pathname.match(/^\/problems\/([^/]+)$/);
    if (problemMatch) return <ProblemWorkspacePage key={problemMatch[1]} problemId={problemMatch[1]} />;

    return <NotFoundPage />;
};

const getAdminPage = (pathname) => {
    if (pathname === "/admin") return <AdminDashboardPage />;
    if (pathname === "/admin/problems") return <AdminProblemsPage />;
    if (pathname === "/admin/problems/new") return <ProblemFormPage />;
    if (pathname === "/admin/team") return <AdminTeamPage />;

    const editMatch = pathname.match(/^\/admin\/problems\/([^/]+)\/edit$/);
    if (editMatch) return <ProblemFormPage problemId={editMatch[1]} />;

    return <NotFoundPage />;
};

const AppContent = () => {
    const { pathname } = useRouter();
    const isAdminArea = pathname.startsWith("/admin") && pathname !== "/admin/signin";

    if (isAdminArea) {
        return (
            <ProtectedRoute adminOnly>
                <AdminShell>{getAdminPage(pathname)}</AdminShell>
            </ProtectedRoute>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-void text-paper">
            <SiteHeader />
            <main className="flex-1">{getPublicPage(pathname)}</main>
        </div>
    );
};

const App = () => (
    <BackendGate>
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    </BackendGate>
);

export default App;
