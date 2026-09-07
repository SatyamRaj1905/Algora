import { useEffect, useState } from "react";
import { ErrorMessage, Field, Button, Panel } from "../components/ui";
import { ArrowRightIcon, CheckIcon, TerminalIcon } from "../components/icons";
import { useAuth } from "../context/AuthContext";
import { Link, navigate, useRouter } from "../hooks/useRouter";

const AuthPage = ({ mode = "signin" }) => {
    const isSignup = mode === "signup";
    const isAdmin = mode === "admin";
    const { search } = useRouter();
    const { user, login, register } = useAuth();
    const [form, setForm] = useState({ firstName: "", lastName: "", emailId: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const nextPath = new URLSearchParams(search).get("next");

    useEffect(() => {
        if (user && (!isAdmin || user.role === "admin")) {
            navigate(nextPath || (user.role === "admin" ? "/admin" : "/dashboard"), { replace: true });
        }
    }, [user, isAdmin, nextPath]);

    const updateField = (event) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            const authenticatedUser = isSignup
                ? await register(form)
                : await login(
                    { emailId: form.emailId, password: form.password },
                    isAdmin ? "admin" : undefined,
                );

            navigate(nextPath || (authenticatedUser.role === "admin" ? "/admin" : "/dashboard"));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    const title = isSignup ? "Create your account" : isAdmin ? "Admin access" : "Welcome back";
    const subtitle = isSignup
        ? "Save submissions, track solved problems, and join the leaderboard."
        : isAdmin
            ? "Use an account with the admin role to open the control system."
            : "Continue your practice session where you left off.";

    return (
        <div className={`relative min-h-[calc(100vh-4rem)] overflow-hidden ${isAdmin ? "admin-theme" : ""}`}>
            <div className={`pointer-events-none absolute inset-0 opacity-25 [background-size:36px_36px] ${isAdmin ? "[background-image:linear-gradient(rgba(255,200,87,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,200,87,0.06)_1px,transparent_1px)]" : "[background-image:linear-gradient(rgba(183,255,90,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(183,255,90,0.06)_1px,transparent_1px)]"}`} />
            <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
                <div className="hidden lg:block">
                    <span className={`grid h-12 w-12 place-items-center border ${isAdmin ? "border-amber bg-amber/10 text-amber" : "border-mint bg-mint/10 text-mint"}`}>
                        <TerminalIcon />
                    </span>
                    <p className={`mt-8 font-mono text-xs font-bold uppercase tracking-[0.18em] ${isAdmin ? "text-amber" : "text-mint"}`}>
                        {isAdmin ? "Restricted area" : "A calmer way to practice"}
                    </p>
                    <h1 className="mt-4 max-w-md text-5xl font-semibold leading-tight tracking-[-0.04em] text-paper">
                        {isSignup ? "Build a record of better thinking." : isAdmin ? "Manage the arena with clarity." : "Return to the work that matters."}
                    </h1>
                    <div className="mt-8 space-y-4 text-sm text-muted">
                        {(isAdmin
                            ? ["Publish and update coding problems", "Review platform activity", "Create additional admin accounts"]
                            : ["Explore every problem without a paywall", "Run code before creating an account", "Keep a clean history of your progress"]
                        ).map((item) => (
                            <p className="flex items-center gap-3" key={item}><CheckIcon className={isAdmin ? "text-amber" : "text-mint"} /> {item}</p>
                        ))}
                    </div>
                </div>

                <Panel className="mx-auto w-full max-w-lg p-5 sm:p-8">
                    <div className="border-b border-line pb-6">
                        <p className={`font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${isAdmin ? "text-amber" : "text-mint"}`}>
                            {isSignup ? "New user" : isAdmin ? "Privileged sign in" : "User sign in"}
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold text-paper sm:text-3xl">{title}</h2>
                        <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>
                    </div>

                    <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                        {isSignup && (
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="First name" name="firstName" value={form.firstName} onChange={updateField} required minLength={3} autoComplete="given-name" />
                                <Field label="Last name" name="lastName" value={form.lastName} onChange={updateField} minLength={3} autoComplete="family-name" />
                            </div>
                        )}
                        <Field label="Email address" name="emailId" value={form.emailId} onChange={updateField} required type="email" autoComplete="email" placeholder="you@example.com" />
                        <Field
                            label="Password"
                            hint={isSignup ? "Use 8+ mixed characters" : undefined}
                            name="password"
                            value={form.password}
                            onChange={updateField}
                            required
                            type="password"
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            placeholder="••••••••••"
                        />
                        <ErrorMessage message={error} />
                        <Button className="min-h-12 w-full" variant={isAdmin ? "admin" : "primary"} type="submit" disabled={submitting}>
                            {submitting ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
                            {!submitting && <ArrowRightIcon />}
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-sm text-muted">
                        {isSignup ? "Already have an account?" : "New to Algora?"}{" "}
                        <Link className={`font-medium ${isAdmin ? "text-amber" : "text-mint"}`} to={isSignup ? "/signin" : "/signup"}>
                            {isSignup ? "Sign in" : "Create one"}
                        </Link>
                    </p>
                    {isAdmin && (
                        <p className="mt-4 border-t border-line pt-4 text-center text-xs leading-5 text-muted">
                            Admin accounts are created by an existing admin. The first admin is prepared directly in MongoDB during setup.
                        </p>
                    )}
                </Panel>
            </div>
        </div>
    );
};

export default AuthPage;
