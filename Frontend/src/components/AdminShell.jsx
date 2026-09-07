import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, navigate, useRouter } from "../hooks/useRouter";
import {
    CloseIcon,
    CodeIcon,
    DashboardIcon,
    LogOutIcon,
    MenuIcon,
    PlusIcon,
    TerminalIcon,
    UsersIcon,
} from "./icons";

const navItems = [
    { label: "Overview", to: "/admin", icon: DashboardIcon },
    { label: "Problems", to: "/admin/problems", icon: CodeIcon },
    { label: "Create problem", to: "/admin/problems/new", icon: PlusIcon },
    { label: "Team & users", to: "/admin/team", icon: UsersIcon },
];

const AdminShell = ({ children }) => {
    const { pathname } = useRouter();
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);

    const isActive = (to) => to === "/admin"
        ? pathname === to
        : pathname === to || pathname.startsWith(`${to}/`);

    const handleLogout = async () => {
        await logout();
        navigate("/admin/signin");
    };

    const Sidebar = () => (
        <div className="flex h-full flex-col">
            <Link className="flex h-16 items-center gap-3 border-b border-line px-5" to="/admin">
                <span className="grid h-8 w-8 place-items-center border border-amber bg-amber text-void">
                    <TerminalIcon size={17} />
                </span>
                <div>
                    <p className="font-mono text-xs font-bold tracking-[0.18em] text-paper">ALGORA</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-amber">Admin system</p>
                </div>
            </Link>

            <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
                {navItems.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                        <Link
                            key={item.to}
                            className={`flex items-center gap-3 border px-3 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.1em] transition ${isActive(item.to) ? "border-amber/30 bg-amber/10 text-amber" : "border-transparent text-muted hover:bg-panel-soft hover:text-paper"}`}
                            onClick={() => setOpen(false)}
                            to={item.to}
                        >
                            <ItemIcon size={17} /> {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-line p-4">
                <div className="mb-3 min-w-0">
                    <p className="truncate text-sm font-medium text-paper">{user?.firstName}</p>
                    <p className="truncate text-xs text-muted">{user?.emailId}</p>
                </div>
                <button
                    className="flex w-full items-center gap-2 border border-line px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted hover:border-red-400/40 hover:text-red-300"
                    onClick={handleLogout}
                >
                    <LogOutIcon size={16} /> Log out
                </button>
            </div>
        </div>
    );

    return (
        <div className="admin-theme min-h-screen bg-void">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-panel lg:block">
                <Sidebar />
            </aside>

            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-panel px-4 lg:ml-64 lg:px-8">
                <button
                    className="grid h-10 w-10 place-items-center border border-line lg:hidden"
                    onClick={() => setOpen(true)}
                    aria-label="Open admin navigation"
                >
                    <MenuIcon />
                </button>
                <div className="ml-auto flex items-center gap-3">
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.15em] text-muted sm:inline">Privileged session</span>
                    <span className="h-2 w-2 bg-amber shadow-[0_0_12px_rgba(255,200,87,0.7)]" />
                </div>
            </header>

            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} aria-label="Close navigation" />
                    <aside className="relative h-full w-72 max-w-[85vw] border-r border-line bg-panel">
                        <button
                            className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center text-muted"
                            onClick={() => setOpen(false)}
                            aria-label="Close admin navigation"
                        >
                            <CloseIcon />
                        </button>
                        <Sidebar />
                    </aside>
                </div>
            )}

            <main className="lg:ml-64">
                <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">{children}</div>
            </main>
        </div>
    );
};

export default AdminShell;
