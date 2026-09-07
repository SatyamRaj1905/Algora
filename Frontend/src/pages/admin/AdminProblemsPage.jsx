import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { EditIcon, PlusIcon, TrashIcon } from "../../components/icons";
import { Badge, Button, DifficultyBadge, EmptyState, ErrorMessage, Panel, Spinner, buttonStyles } from "../../components/ui";
import { Link } from "../../hooks/useRouter";

const AdminProblemsPage = () => {
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState("");

    const loadProblems = async () => {
        setLoading(true);
        try {
            setProblems(await apiRequest("/problem/getAllProblem"));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProblems();
    }, []);

    const deleteProblem = async (problem) => {
        const confirmed = window.confirm(`Delete “${problem.title}”? Its submissions will also be removed. This cannot be undone.`);
        if (!confirmed) return;

        setDeletingId(problem._id);
        setError("");
        try {
            await apiRequest(`/problem/delete/${problem._id}`, { method: "DELETE" });
            setProblems((current) => current.filter((item) => item._id !== problem._id));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setDeletingId("");
        }
    };

    return (
        <div>
            <div className="flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-amber">Content system</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">Problem library</h1>
                    <p className="mt-2 text-sm text-muted">Create, validate, update, or remove coding challenges.</p>
                </div>
                <Link className={buttonStyles("admin", "min-h-11")} to="/admin/problems/new"><PlusIcon /> New problem</Link>
            </div>

            <div className="mt-7">
                <ErrorMessage message={error} />
                {loading && <Panel className="grid min-h-48 place-items-center"><Spinner label="Loading problem records" tone="amber" /></Panel>}
                {!loading && problems.length === 0 && (
                    <EmptyState tone="amber" title="No problems yet" message="Create the first challenge. The reference solution will be validated before it is saved." action={<Link className={buttonStyles("admin")} to="/admin/problems/new">Create problem</Link>} />
                )}
                {!loading && problems.length > 0 && (
                    <Panel className="overflow-x-auto">
                        <div className="min-w-[760px]">
                            <div className="grid grid-cols-[1fr_120px_130px_180px] border-b border-line bg-panel-soft px-5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                <span>Problem</span><span>Difficulty</span><span>Topic</span><span className="text-right">Actions</span>
                            </div>
                            {problems.map((problem) => (
                                <div className="grid grid-cols-[1fr_120px_130px_180px] items-center border-b border-line px-5 py-4 last:border-b-0" key={problem._id}>
                                    <div className="min-w-0"><p className="truncate text-sm font-medium text-paper">{problem.title}</p><p className="mt-1 truncate font-mono text-[9px] text-muted">{problem._id}</p></div>
                                    <span><DifficultyBadge difficulty={problem.difficulty} admin /></span>
                                    <span><Badge tone="muted">{problem.tags}</Badge></span>
                                    <div className="flex justify-end gap-2">
                                        <Link className={buttonStyles("adminSecondary", "min-h-9 px-3")} to={`/admin/problems/${problem._id}/edit`}><EditIcon size={15} /> Edit</Link>
                                        <Button className="min-h-9 px-3" variant="danger" onClick={() => deleteProblem(problem)} disabled={deletingId === problem._id}><TrashIcon size={15} /> {deletingId === problem._id ? "..." : "Delete"}</Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Panel>
                )}
            </div>
        </div>
    );
};

export default AdminProblemsPage;
