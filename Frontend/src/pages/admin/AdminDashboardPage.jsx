import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { ArrowRightIcon, CodeIcon, PlusIcon, UsersIcon } from "../../components/icons";
import { ErrorMessage, Panel, Spinner, StatCard, buttonStyles } from "../../components/ui";
import { Link } from "../../hooks/useRouter";

const AdminDashboardPage = () => {
    const { user } = useAuth();
    const [overview, setOverview] = useState(null);
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            apiRequest("/user/admin/overview"),
            apiRequest("/problem/getAllProblem"),
        ])
            .then(([overviewData, problemsData]) => {
                setOverview(overviewData);
                setProblems(problemsData.slice(0, 5));
            })
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <div className="grid min-h-[65vh] place-items-center"><Spinner label="Loading admin system" tone="amber" /></div>;
    }

    return (
        <div>
            <div className="flex flex-col gap-5 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-amber">Control overview</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">Good to see you, {user?.firstName}.</h1>
                    <p className="mt-2 text-sm text-muted">A live summary of the platform records you can manage.</p>
                </div>
                <Link className={buttonStyles("admin", "min-h-11")} to="/admin/problems/new"><PlusIcon /> New problem</Link>
            </div>

            <ErrorMessage message={error} />
            {overview && (
                <>
                    <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                        <StatCard tone="amber" label="Users" value={overview.users} />
                        <StatCard tone="amber" label="Problems" value={overview.problems} />
                        <StatCard tone="amber" label="Submissions" value={overview.submissions} />
                        <StatCard tone="amber" label="Accepted" value={overview.accepted} />
                        <StatCard tone="amber" label="Admins" value={overview.admins} />
                    </div>

                    <div className="mt-7 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                        <Panel>
                            <div className="flex items-center justify-between border-b border-line px-5 py-4">
                                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper"><CodeIcon className="text-amber" /> Recent problems</div>
                                <Link className="font-mono text-[10px] uppercase tracking-[0.12em] text-amber" to="/admin/problems">Manage all</Link>
                            </div>
                            {problems.length > 0 ? problems.map((problem) => (
                                <Link className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 last:border-b-0 hover:bg-panel-soft" key={problem._id} to={`/admin/problems/${problem._id}/edit`}>
                                    <div className="min-w-0"><p className="truncate text-sm font-medium text-paper">{problem.title}</p><p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{problem.difficulty} · {problem.tags}</p></div>
                                    <ArrowRightIcon className="shrink-0 text-muted" />
                                </Link>
                            )) : <p className="p-7 text-sm text-muted">No problems have been created yet.</p>}
                        </Panel>

                        <Panel className="p-5">
                            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper">Quick actions</p>
                            <div className="mt-5 space-y-3">
                                <Link className="flex items-center gap-3 border border-line bg-void p-4 text-sm text-paper hover:border-amber/50" to="/admin/problems/new"><PlusIcon className="text-amber" /> Publish a problem</Link>
                                <Link className="flex items-center gap-3 border border-line bg-void p-4 text-sm text-paper hover:border-amber/50" to="/admin/problems"><CodeIcon className="text-amber" /> Edit problem library</Link>
                                <Link className="flex items-center gap-3 border border-line bg-void p-4 text-sm text-paper hover:border-amber/50" to="/admin/team"><UsersIcon className="text-amber" /> Manage admin team</Link>
                            </div>
                        </Panel>
                    </div>
                </>
            )}
        </div>
    );
};

export default AdminDashboardPage;
