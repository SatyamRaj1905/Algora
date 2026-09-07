import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ArrowRightIcon, CheckIcon, CloseIcon, CodeIcon, TrophyIcon, UserIcon } from "../components/icons";
import { Badge, Button, DifficultyBadge, EmptyState, ErrorMessage, Panel, Spinner, StatCard, buttonStyles } from "../components/ui";
import { Link } from "../hooks/useRouter";

const DashboardPage = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [solvedProblems, setSolvedProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [codeViewer, setCodeViewer] = useState(null);
    const [selectedSubmissionId, setSelectedSubmissionId] = useState("");
    const [codeLoadingId, setCodeLoadingId] = useState("");
    const [codeError, setCodeError] = useState("");

    useEffect(() => {
        Promise.all([
            apiRequest("/user/me"),
            apiRequest("/problem/problemSolvedByUser"),
        ])
            .then(([profileData, solvedData]) => {
                setProfile(profileData);
                setSolvedProblems(solvedData);
            })
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const showSubmittedCode = async (problem) => {
        setCodeLoadingId(problem._id);
        setCodeError("");
        setCodeViewer(null);

        try {
            const data = await apiRequest(`/problem/submittedProblem/${problem._id}`);

            if (data.submissions.length === 0) {
                throw new Error("No saved submission was found for this problem.");
            }

            const latestAccepted = data.submissions.find(
                (submission) => submission.status === "accepted",
            );

            setCodeViewer({ problem, submissions: data.submissions });
            setSelectedSubmissionId(latestAccepted?._id || data.submissions[0]._id);
        } catch (requestError) {
            setCodeError(requestError.message);
        } finally {
            setCodeLoadingId("");
        }
    };

    const selectedSubmission = codeViewer?.submissions.find(
        (submission) => submission._id === selectedSubmissionId,
    );

    if (loading) {
        return <div className="grid min-h-[65vh] place-items-center"><Spinner label="Loading your dashboard" /></div>;
    }

    return (
        <div className="mx-auto min-h-[70vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <ErrorMessage message={error} />
            <div className="flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-mint">User dashboard</p>
                    <h1 className="mt-3 text-4xl font-semibold tracking-tight text-paper sm:text-5xl">Keep the streak alive, {user?.firstName}.</h1>
                    <p className="mt-3 text-sm text-muted">Your progress, recent judge results, and solved archive in one place.</p>
                </div>
                <Link className={buttonStyles("primary", "min-h-11")} to="/problems">Solve a problem <ArrowRightIcon /></Link>
            </div>

            {profile && (
                <>
                    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard label="Problems solved" value={profile.stats.solved} detail="Unique accepted problems" />
                        <StatCard label="Submissions" value={profile.stats.submissions} detail="All saved judge attempts" />
                        <StatCard label="Accepted runs" value={profile.stats.acceptedSubmissions} detail="Accepted submissions" />
                        <StatCard label="Acceptance" value={`${profile.stats.submissions ? Math.round((profile.stats.acceptedSubmissions / profile.stats.submissions) * 100) : 0}%`} detail="Accepted / submissions" />
                    </div>

                    <div className="mt-7 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                        <Panel>
                            <div className="flex items-center justify-between border-b border-line px-5 py-4">
                                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper"><CodeIcon className="text-mint" /> Recent submissions</div>
                                <Link className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint" to="/submissions">View all</Link>
                            </div>
                            {profile.recentSubmissions.length > 0 ? (
                                <div>
                                    {profile.recentSubmissions.map((submission) => (
                                        <div className="grid gap-3 border-b border-line px-5 py-4 last:border-b-0 sm:grid-cols-[1fr_auto_auto] sm:items-center" key={submission._id}>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-paper">{submission.problemId?.title || "Deleted problem"}</p>
                                                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{submission.language} · {new Date(submission.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <Badge tone={submission.status === "accepted" ? "green" : submission.status === "wrong" ? "amber" : "red"}>{submission.status}</Badge>
                                            <span className="font-mono text-xs text-muted">{submission.testCasesPassed}/{submission.testCasesTotal}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center text-sm text-muted">No submissions yet. Run a solution and submit it when ready.</div>
                            )}
                        </Panel>

                        <Panel className="p-5">
                            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper"><UserIcon className="text-mint" /> Profile</div>
                            <div className="mt-6 grid h-16 w-16 place-items-center border border-mint/40 bg-mint/10 font-mono text-2xl font-bold text-mint">
                                {profile.user.firstName[0]?.toUpperCase()}
                            </div>
                            <h2 className="mt-4 text-xl font-semibold text-paper">{profile.user.firstName} {profile.user.lastName}</h2>
                            <p className="mt-1 break-all text-sm text-muted">{profile.user.emailId}</p>
                            <div className="mt-5 border-t border-line pt-5">
                                <Badge>User account</Badge>
                            </div>
                        </Panel>
                    </div>

                    <div className="mt-7">
                        <div className="mb-4 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-paper"><TrophyIcon className="text-mint" /> Solved archive</div>
                        {solvedProblems.length === 0 ? (
                            <EmptyState
                                title="Your solved archive is empty"
                                message="Choose a problem, submit an accepted solution, and it will appear here."
                                action={<Link className={buttonStyles("primary")} to="/problems">Browse problems</Link>}
                            />
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                                {solvedProblems.map((problem) => (
                                    <div className="border border-line bg-panel p-4" key={problem._id}>
                                        <div className="flex items-center gap-4">
                                            <span className="grid h-9 w-9 shrink-0 place-items-center border border-mint/30 bg-mint/10 text-mint"><CheckIcon /></span>
                                            <div className="min-w-0"><p className="truncate text-sm font-medium text-paper">{problem.title}</p><div className="mt-2 flex gap-2"><DifficultyBadge difficulty={problem.difficulty} /><Badge tone="muted">{problem.tags}</Badge></div></div>
                                        </div>
                                        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
                                            <Link className={buttonStyles("secondary", "min-h-9 px-2")} to={`/problems/${problem._id}`}>Open problem</Link>
                                            <Button className="min-h-9 px-2" onClick={() => showSubmittedCode(problem)} disabled={codeLoadingId === problem._id}>
                                                <CodeIcon size={15} /> {codeLoadingId === problem._id ? "Loading..." : "View code"}
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-4"><ErrorMessage message={codeError} /></div>

                        {codeViewer && selectedSubmission && (
                            <Panel className="mt-5 overflow-hidden">
                                <div className="flex flex-col gap-4 border-b border-line bg-panel-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-mint">Your submitted code</p>
                                        <h3 className="mt-1 font-semibold text-paper">{codeViewer.problem.title}</h3>
                                    </div>
                                    <button className="grid h-9 w-9 place-items-center border border-line text-muted hover:text-paper" onClick={() => setCodeViewer(null)} aria-label="Close submitted code">
                                        <CloseIcon size={16} />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-end sm:justify-between">
                                    <label className="block min-w-0 flex-1">
                                        <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Choose an attempt</span>
                                        <select className="min-h-10 w-full border border-line bg-void px-3 font-mono text-xs text-paper" value={selectedSubmissionId} onChange={(event) => setSelectedSubmissionId(event.target.value)}>
                                            {codeViewer.submissions.map((submission) => (
                                                <option key={submission._id} value={submission._id}>
                                                    {submission.status} · {submission.language} · {new Date(submission.createdAt).toLocaleString()}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <Badge tone={selectedSubmission.status === "accepted" ? "green" : selectedSubmission.status === "wrong" ? "amber" : "red"}>{selectedSubmission.status}</Badge>
                                </div>
                                <pre className="max-h-[560px] overflow-auto whitespace-pre p-4 font-mono text-xs leading-6 text-mint-soft sm:p-5">{selectedSubmission.code}</pre>
                            </Panel>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default DashboardPage;
