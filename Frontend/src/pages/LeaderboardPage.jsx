import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { TrophyIcon } from "../components/icons";
import { EmptyState, ErrorMessage, Panel, Spinner } from "../components/ui";

const LeaderboardPage = () => {
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        apiRequest("/user/leaderboard")
            .then(setLeaders)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="mx-auto min-h-[70vh] max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center border border-mint/40 bg-mint/10 text-mint"><TrophyIcon /></span>
                <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-mint">Public standings</p>
                <h1 className="mt-3 text-4xl font-semibold tracking-tight text-paper sm:text-5xl">Consistency, ranked.</h1>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">Rankings are based on the number of unique problems solved. Keep practicing; every accepted problem counts once.</p>
            </div>

            <div className="mt-10">
                {loading && <Panel className="grid min-h-52 place-items-center"><Spinner label="Calculating standings" /></Panel>}
                <ErrorMessage message={error} />
                {!loading && !error && leaders.length === 0 && <EmptyState title="No rankings yet" message="The leaderboard will appear after the first user solves a problem." />}
                {!loading && !error && leaders.length > 0 && (
                    <Panel className="overflow-hidden">
                        <div className="grid grid-cols-[64px_1fr_90px] border-b border-line bg-panel-soft px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:grid-cols-[90px_1fr_130px] sm:px-6">
                            <span>Rank</span><span>User</span><span className="text-right">Solved</span>
                        </div>
                        {leaders.map((leader, index) => (
                            <div className="grid grid-cols-[64px_1fr_90px] items-center border-b border-line px-4 py-4 last:border-b-0 sm:grid-cols-[90px_1fr_130px] sm:px-6" key={leader._id}>
                                <span className={`font-mono text-sm font-bold ${index < 3 ? "text-mint" : "text-muted"}`}>#{String(index + 1).padStart(2, "0")}</span>
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className={`grid h-9 w-9 shrink-0 place-items-center border font-mono text-xs font-bold ${index === 0 ? "border-amber bg-amber/10 text-amber" : "border-line bg-void text-muted"}`}>
                                        {leader.firstName?.[0]?.toUpperCase() || "?"}
                                    </span>
                                    <span className="truncate font-medium text-paper">{leader.firstName} {leader.lastName || ""}</span>
                                </div>
                                <span className="text-right font-mono text-lg font-bold text-paper">{leader.solvedCount}</span>
                            </div>
                        ))}
                    </Panel>
                )}
            </div>
        </div>
    );
};

export default LeaderboardPage;
