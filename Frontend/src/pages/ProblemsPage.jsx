import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import { ArrowRightIcon, CodeIcon } from "../components/icons";
import { Badge, DifficultyBadge, EmptyState, ErrorMessage, Panel, Spinner } from "../components/ui";
import { Link } from "../hooks/useRouter";

const filters = ["all", "easy", "medium", "hard"];
const difficultyRank = { easy: 1, medium: 2, hard: 3 };

const ProblemsPage = () => {
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [difficulty, setDifficulty] = useState("all");
    const [sortOrder, setSortOrder] = useState("newest");

    useEffect(() => {
        apiRequest("/problem/getAllProblem")
            .then(setProblems)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const visibleProblems = useMemo(() => {
        const filteredProblems = problems.filter((problem) => {
            const matchesDifficulty = difficulty === "all" || problem.difficulty === difficulty;
            const query = search.trim().toLowerCase();
            const matchesSearch = !query
                || problem.title.toLowerCase().includes(query)
                || problem.tags.toLowerCase().includes(query);
            return matchesDifficulty && matchesSearch;
        });

        if (sortOrder === "newest") {
            return filteredProblems;
        }

        const direction = sortOrder === "easy-hard" ? 1 : -1;
        return [...filteredProblems].sort((firstProblem, secondProblem) => (
            (difficultyRank[firstProblem.difficulty] - difficultyRank[secondProblem.difficulty])
            * direction
        ));
    }, [problems, difficulty, search, sortOrder]);

    return (
        <div className="mx-auto min-h-[70vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="flex flex-col gap-5 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
                <div>
                    <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-mint"><CodeIcon /> Problem archive</div>
                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-paper sm:text-5xl">Find your next challenge.</h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">Open any problem and run code as a guest. Sign in only when you want to submit and save the result.</p>
                </div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{visibleProblems.length} / {problems.length} shown</p>
            </div>

            <div className="mt-7 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
                <label>
                    <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Search title or topic</span>
                    <input
                        className="min-h-11 w-full border border-line bg-panel px-4 text-sm text-paper placeholder:text-muted/60 focus:border-mint"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Try array, graph, or a title..."
                    />
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex flex-wrap gap-2">
                        {filters.map((filter) => (
                            <button
                                className={`min-h-11 border px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${difficulty === filter ? "border-mint bg-mint text-void" : "border-line bg-panel text-muted hover:text-paper"}`}
                                key={filter}
                                onClick={() => setDifficulty(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                    <label>
                        <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Sort difficulty</span>
                        <select
                            className="min-h-11 w-full border border-line bg-panel px-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-paper focus:border-mint sm:w-44"
                            value={sortOrder}
                            onChange={(event) => setSortOrder(event.target.value)}
                        >
                            <option value="newest">Newest first</option>
                            <option value="easy-hard">Easy to hard</option>
                            <option value="hard-easy">Hard to easy</option>
                        </select>
                    </label>
                </div>
            </div>

            <div className="mt-7">
                {loading && <Panel className="grid min-h-48 place-items-center"><Spinner label="Loading problem archive" /></Panel>}
                <ErrorMessage message={error} />
                {!loading && !error && visibleProblems.length === 0 && (
                    <EmptyState title="No matching problems" message="Clear the search or choose a different difficulty. If the archive is empty, an admin can publish the first problem." />
                )}
                {!loading && !error && visibleProblems.length > 0 && (
                    <div className="overflow-hidden border border-line bg-panel">
                        <div className="hidden grid-cols-[70px_1fr_130px_130px_44px] border-b border-line bg-panel-soft px-5 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted md:grid">
                            <span>ID</span><span>Problem</span><span>Difficulty</span><span>Topic</span><span />
                        </div>
                        {visibleProblems.map((problem, index) => (
                            <Link
                                className="group grid gap-4 border-b border-line p-5 last:border-b-0 hover:bg-panel-soft md:grid-cols-[70px_1fr_130px_130px_44px] md:items-center md:gap-0"
                                key={problem._id}
                                to={`/problems/${problem._id}`}
                            >
                                <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                                <span className="font-medium text-paper group-hover:text-mint">{problem.title}</span>
                                <span><DifficultyBadge difficulty={problem.difficulty} /></span>
                                <span><Badge tone="muted">{problem.tags}</Badge></span>
                                <ArrowRightIcon className="hidden text-muted group-hover:text-mint md:block" />
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProblemsPage;
