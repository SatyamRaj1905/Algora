import { AlertIcon } from "./icons";

export const buttonStyles = (variant = "primary", className = "") => {
    const variants = {
        primary: "border-mint bg-mint text-void hover:bg-mint-soft",
        secondary: "border-line bg-panel text-paper hover:border-muted hover:bg-panel-soft",
        danger: "border-red-400/40 bg-red-400/10 text-red-300 hover:bg-red-400/20",
        admin: "border-amber bg-amber text-void hover:bg-[#ffd77d]",
        adminSecondary: "border-line bg-panel text-paper hover:border-amber/60 hover:text-amber",
        ghost: "border-transparent bg-transparent text-muted hover:text-paper",
    };

    return `inline-flex min-h-10 items-center justify-center gap-2 border px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;
};

export const Button = ({ variant = "primary", className = "", type = "button", ...props }) => (
    <button type={type} className={buttonStyles(variant, className)} {...props} />
);

export const Panel = ({ className = "", children }) => (
    <div className={`border border-line bg-panel ${className}`}>{children}</div>
);

export const Badge = ({ children, tone = "green", className = "" }) => {
    const tones = {
        green: "border-mint/30 bg-mint/10 text-mint",
        amber: "border-amber/30 bg-amber/10 text-amber",
        muted: "border-line bg-panel-soft text-muted",
        red: "border-red-400/30 bg-red-400/10 text-red-300",
    };

    return (
        <span className={`inline-flex items-center border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${tones[tone]} ${className}`}>
            {children}
        </span>
    );
};

export const DifficultyBadge = ({ difficulty, admin = false }) => {
    const tones = { easy: "green", medium: "amber", hard: "red" };
    return <Badge tone={admin ? "amber" : tones[difficulty] || "muted"}>{difficulty}</Badge>;
};

export const Spinner = ({ label = "Loading", tone = "mint" }) => (
    <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-muted">
        <span className={`h-2.5 w-2.5 animate-pulse ${tone === "amber" ? "bg-amber" : "bg-mint"}`} />
        {label}
    </div>
);

export const ErrorMessage = ({ message }) => message ? (
    <div className="flex gap-3 border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200" role="alert">
        <AlertIcon className="mt-0.5 shrink-0" />
        <span>{message}</span>
    </div>
) : null;

export const EmptyState = ({ title, message, action, tone = "mint" }) => (
    <Panel className="p-8 text-center sm:p-12">
        <p className={`font-mono text-xs uppercase tracking-[0.16em] ${tone === "amber" ? "text-amber" : "text-mint"}`}>No data returned</p>
        <h2 className="mt-3 text-2xl font-semibold text-paper">{title}</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">{message}</p>
        {action && <div className="mt-6">{action}</div>}
    </Panel>
);

export const Field = ({ label, hint, className = "", ...props }) => (
    <label className="block">
        <span className="mb-2 flex items-center justify-between gap-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-paper">
            {label}
            {hint && <span className="normal-case tracking-normal text-muted">{hint}</span>}
        </span>
        <input
            className={`min-h-11 w-full border border-line bg-void px-3 py-2.5 text-sm text-paper placeholder:text-muted/60 focus:border-mint ${className}`}
            {...props}
        />
    </label>
);

export const SelectField = ({ label, className = "", children, ...props }) => (
    <label className="block">
        <span className="mb-2 block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-paper">{label}</span>
        <select
            className={`min-h-11 w-full border border-line bg-void px-3 py-2.5 text-sm text-paper focus:border-mint ${className}`}
            {...props}
        >
            {children}
        </select>
    </label>
);

export const TextAreaField = ({ label, hint, className = "", ...props }) => (
    <label className="block">
        <span className="mb-2 flex items-center justify-between gap-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-paper">
            {label}
            {hint && <span className="normal-case tracking-normal text-muted">{hint}</span>}
        </span>
        <textarea
            className={`w-full resize-y border border-line bg-void px-3 py-2.5 text-sm text-paper placeholder:text-muted/60 focus:border-mint ${className}`}
            {...props}
        />
    </label>
);

export const StatCard = ({ label, value, detail, tone = "green" }) => (
    <Panel className="p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{label}</p>
        <p className={`mt-3 font-mono text-3xl font-bold ${tone === "amber" ? "text-amber" : "text-mint"}`}>{value}</p>
        {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
    </Panel>
);
