import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, navigate, useRouter } from "../hooks/useRouter";
import { CloseIcon, LogOutIcon, MenuIcon, TerminalIcon, UserIcon } from "./icons";
import { buttonStyles } from "./ui";

const navItems = [
    { label: "Problems", to: "/problems" },
    { label: "Leaderboard", to: "/leaderboard" },
];

const SiteHeader = () => {
    const { pathname } = useRouter();
    const { user, isAdmin, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const isAdminPage = pathname.startsWith("/admin");

    const handleLogout = async () => {
        await logout();
        setOpen(false);
        navigate("/");
    };

    const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`);

    return (
        <header className={`sticky top-0 z-40 border-b border-line bg-void/95 backdrop-blur ${isAdminPage ? "admin-theme" : ""}`}>
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link className="flex items-center gap-2.5" to="/" aria-label="Algora home">
                    <span className={`grid h-8 w-8 place-items-center border text-void ${isAdminPage ? "border-amber bg-amber" : "border-mint bg-mint"}`}>
                        <TerminalIcon size={17} />
                    </span>
                    <span className="font-mono text-sm font-bold tracking-[0.2em] text-paper">ALGORA</span>
                </Link>

                <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
                    {navItems.map((item) => (
                        <Link
                            key={item.to}
                            className={`font-mono text-xs uppercase tracking-[0.12em] transition ${isActive(item.to) ? "text-mint" : "text-muted hover:text-paper"}`}
                            to={item.to}
                        >
                            {item.label}
                        </Link>
                    ))}
                    <Link
                        className="border border-amber/30 bg-amber/10 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber transition hover:bg-amber hover:text-void"
                        to={isAdmin ? "/admin" : "/admin/signin"}
                    >
                        Admin
                    </Link>
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    {user ? (
                        <>
                            <Link
                                className={buttonStyles("secondary", "max-w-48 normal-case tracking-normal")}
                                to={isAdmin ? "/admin" : "/dashboard"}
                            >
                                <UserIcon /> {user.firstName}
                            </Link>
                            <button
                                className={buttonStyles("ghost", "px-3")}
                                onClick={handleLogout}
                                aria-label="Log out"
                            >
                                <LogOutIcon />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link className={buttonStyles("ghost")} to="/signin">Sign in</Link>
                            <Link className={buttonStyles(isAdminPage ? "admin" : "primary")} to="/signup">Create account</Link>
                        </>
                    )}
                </div>

                <button
                    className="grid h-10 w-10 place-items-center border border-line text-paper md:hidden"
                    onClick={() => setOpen((current) => !current)}
                    aria-expanded={open}
                    aria-label="Toggle navigation"
                >
                    {open ? <CloseIcon /> : <MenuIcon />}
                </button>
            </div>

            {open && (
                <div className="border-t border-line bg-panel px-4 py-4 md:hidden">
                    <nav className="mx-auto grid max-w-7xl gap-2" aria-label="Mobile navigation">
                        {navItems.map((item) => (
                            <Link
                                key={item.to}
                                className={`border border-transparent px-3 py-3 font-mono text-xs uppercase tracking-[0.12em] ${isActive(item.to) ? "border-mint/30 bg-mint/10 text-mint" : "text-muted"}`}
                                onClick={() => setOpen(false)}
                                to={item.to}
                            >
                                {item.label}
                            </Link>
                        ))}
                        <Link
                            className="border border-amber/30 bg-amber/10 px-3 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-amber"
                            onClick={() => setOpen(false)}
                            to={isAdmin ? "/admin" : "/admin/signin"}
                        >
                            Admin
                        </Link>
                        {user ? (
                            <>
                                <Link
                                    className={buttonStyles("secondary", "mt-2 w-full")}
                                    onClick={() => setOpen(false)}
                                    to={isAdmin ? "/admin" : "/dashboard"}
                                >
                                    {isAdmin ? "Admin console" : "My dashboard"}
                                </Link>
                                <button className={buttonStyles("ghost", "w-full")} onClick={handleLogout}>
                                    <LogOutIcon /> Log out
                                </button>
                            </>
                        ) : (
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                <Link className={buttonStyles(isAdminPage ? "adminSecondary" : "secondary")} onClick={() => setOpen(false)} to="/signin">Sign in</Link>
                                <Link className={buttonStyles(isAdminPage ? "admin" : "primary")} onClick={() => setOpen(false)} to="/signup">Join free</Link>
                            </div>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
};

export default SiteHeader;
