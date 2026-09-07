import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/client";
import { PlusIcon, UsersIcon } from "../../components/icons";
import { Badge, Button, ErrorMessage, Field, Panel, Spinner } from "../../components/ui";

const AdminTeamPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ firstName: "", lastName: "", emailId: "", password: "" });

    const loadUsers = async () => {
        try {
            setUsers(await apiRequest("/user/admin/users"));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const admins = useMemo(() => users.filter((user) => user.role === "admin"), [users]);

    const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

    const createAdmin = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            const data = await apiRequest("/user/admin/register", {
                method: "POST",
                body: JSON.stringify(form),
            });
            setSuccess(`${data.user.firstName} now has an admin account.`);
            setForm({ firstName: "", lastName: "", emailId: "", password: "" });
            await loadUsers();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <div className="border-b border-line pb-7">
                <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-amber"><UsersIcon /> Identity system</p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">Team & users</h1>
                <p className="mt-2 text-sm text-muted">Review accounts and securely create additional administrators.</p>
            </div>

            <div className="mt-7 grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
                <Panel className="p-5 sm:p-6">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper"><PlusIcon className="text-amber" /> Create admin</div>
                    <p className="mt-2 text-sm leading-6 text-muted">This form is available only to a logged-in admin. The new account does not replace your current session.</p>
                    <form className="mt-6 space-y-5" onSubmit={createAdmin}>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="First name" name="firstName" value={form.firstName} onChange={updateField} minLength={3} required />
                            <Field label="Last name" name="lastName" value={form.lastName} onChange={updateField} minLength={3} />
                        </div>
                        <Field label="Email" name="emailId" value={form.emailId} onChange={updateField} type="email" required />
                        <Field label="Strong password" hint="8+ mixed characters" name="password" value={form.password} onChange={updateField} type="password" required />
                        <ErrorMessage message={error} />
                        {success && <div className="border border-amber/30 bg-amber/10 p-3 text-sm text-amber">{success}</div>}
                        <Button className="w-full" variant="admin" type="submit" disabled={submitting}><PlusIcon /> {submitting ? "Creating..." : "Create admin account"}</Button>
                    </form>
                </Panel>

                <Panel className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-line px-5 py-4">
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper">Account directory</p>
                        <Badge tone="amber">{admins.length} admins · {users.length} total</Badge>
                    </div>
                    {loading ? (
                        <div className="grid min-h-48 place-items-center"><Spinner label="Loading users" tone="amber" /></div>
                    ) : (
                        <div className="max-h-[650px] overflow-auto">
                            {users.map((account) => (
                                <div className="grid gap-3 border-b border-line px-5 py-4 last:border-b-0 sm:grid-cols-[1fr_auto] sm:items-center" key={account._id}>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-paper">{account.firstName} {account.lastName}</p>
                                        <p className="mt-1 truncate text-xs text-muted">{account.emailId}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-[10px] text-muted">{account.solvedCount} solved</span>
                                        <Badge tone={account.role === "admin" ? "amber" : "muted"}>{account.role}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Panel>
            </div>
        </div>
    );
};

export default AdminTeamPage;
