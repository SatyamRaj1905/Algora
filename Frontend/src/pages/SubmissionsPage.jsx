import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { CodeIcon } from "../components/icons";
import { Badge, EmptyState, ErrorMessage, Panel, Spinner, buttonStyles } from "../components/ui";
import { Link } from "../hooks/useRouter";

const SubmissionsPage = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        apiRequest("/submission/history")
            .then(setSubmissions)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-mint"><CodeIcon /> Judge history</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-paper">All submissions.</h1>
            <p className="mt-3 text-sm text-muted">Your latest 100 saved attempts, newest first.</p>

            <div className="mt-8">
                {loading && <Panel className="grid min-h-48 place-items-center"><Spinner label="Loading submissions" /></Panel>}
                <ErrorMessage message={error} />
                {!loading && !error && submissions.length === 0 && (
                    <EmptyState title="No submissions yet" message="Run code freely, then submit a solution to start your history." action={<Link className={buttonStyles("primary")} to="/problems">Browse problems</Link>} />
                )}
                {!loading && !error && submissions.length > 0 && (
                    <Panel className="overflow-x-auto">
                        <div className="min-w-[720px]">
                            <div className="grid grid-cols-[1fr_120px_110px_90px_130px] border-b border-line bg-panel-soft px-5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                <span>Problem</span><span>Status</span><span>Language</span><span>Tests</span><span>Date</span>
                            </div>
                            {submissions.map((submission) => (
                                <div className="grid grid-cols-[1fr_120px_110px_90px_130px] items-center border-b border-line px-5 py-4 text-sm last:border-b-0" key={submission._id}>
                                    {submission.problemId ? <Link className="font-medium text-paper hover:text-mint" to={`/problems/${submission.problemId._id}`}>{submission.problemId.title}</Link> : <span className="text-muted">Deleted problem</span>}
                                    <span><Badge tone={submission.status === "accepted" ? "green" : submission.status === "wrong" ? "amber" : "red"}>{submission.status}</Badge></span>
                                    <span className="font-mono text-xs text-muted">{submission.language}</span>
                                    <span className="font-mono text-xs text-paper">{submission.testCasesPassed}/{submission.testCasesTotal}</span>
                                    <span className="text-xs text-muted">{new Date(submission.createdAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    </Panel>
                )}
            </div>
        </div>
    );
};

export default SubmissionsPage;
