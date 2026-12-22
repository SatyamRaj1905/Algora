import { useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../api/client";
import ProblemChat from "../components/ProblemChat";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../hooks/useRouter";
import {
    ArrowRightIcon,
    CheckIcon,
    CodeIcon,
    PlayIcon,
    SendIcon,
    SparklesIcon,
} from "../components/icons";
import {
    Badge,
    Button,
    DifficultyBadge,
    ErrorMessage,
    Panel,
    Spinner,
} from "../components/ui";

const languageNames = {
    "c++": "C++",
    javascript: "JavaScript",
    java: "Java",
};

const fallbackCode = {
    "c++": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Read input and print your answer\n    return 0;\n}\n",
    javascript: "const fs = require(\"fs\");\nconst input = fs.readFileSync(0, \"utf8\").trim();\n\n// Write your solution here\nconsole.log(input);\n",
    java: "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n",
};

const tabSpaces = "    ";

const ProblemWorkspacePage = ({ problemId }) => {
    const { user, refreshSession } = useAuth();
    const [problem, setProblem] = useState(null);
    const [language, setLanguage] = useState("c++");
    const [code, setCode] = useState(fallbackCode["c++"]);
    const [chatOpen, setChatOpen] = useState(() => new URLSearchParams(window.location.search).get("tab") === "ai");
    const chatTab = useRef(null);
    const [runMode, setRunMode] = useState("tests");
    const [customInput, setCustomInput] = useState("");
    const [result, setResult] = useState(null);
    const [solutionData, setSolutionData] = useState(null);
    const [solutionLanguage, setSolutionLanguage] = useState("");
    const [solutionLoading, setSolutionLoading] = useState(false);
    const [solutionError, setSolutionError] = useState("");
    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);
        apiRequest(`/problem/problemById/${problemId}`)
            .then((data) => {
                setProblem(data);
                const firstStarter = data.startCode?.[0];
                if (firstStarter) {
                    setLanguage(firstStarter.language);
                    setCode(firstStarter.initialCode);
                }
            })
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, [problemId]);

    const languages = useMemo(() => {
        const configured = (problem?.startCode || []).map((starter) => starter.language);
        return configured.length > 0 ? [...new Set(configured)] : ["c++", "javascript", "java"];
    }, [problem]);

    const changeLanguage = (nextLanguage) => {
        setLanguage(nextLanguage);
        const starter = problem?.startCode?.find((item) => item.language === nextLanguage);
        setCode(starter?.initialCode || fallbackCode[nextLanguage] || "// Write your solution here\n");
        setResult(null);
        setError("");
    };

    const handleEditorKeyDown = (event) => {
        if (event.key !== "Tab" || event.shiftKey) return;

        event.preventDefault();

        const editor = event.currentTarget;
        const selectionStart = editor.selectionStart;
        const selectionEnd = editor.selectionEnd;
        let nextCode;
        let nextSelectionStart;
        let nextSelectionEnd;

        if (selectionStart === selectionEnd) {
            nextCode = `${code.slice(0, selectionStart)}${tabSpaces}${code.slice(selectionEnd)}`;
            nextSelectionStart = selectionStart + tabSpaces.length;
            nextSelectionEnd = nextSelectionStart;
        } else {
            const firstSelectedLine = code.lastIndexOf("\n", selectionStart - 1) + 1;
            const selectedLines = code.slice(firstSelectedLine, selectionEnd);
            const indentedLines = selectedLines.replace(/^/gm, tabSpaces);
            const indentedLineCount = selectedLines.split("\n").length;

            nextCode = `${code.slice(0, firstSelectedLine)}${indentedLines}${code.slice(selectionEnd)}`;
            nextSelectionStart = selectionStart + tabSpaces.length;
            nextSelectionEnd = selectionEnd + (tabSpaces.length * indentedLineCount);
        }

        setCode(nextCode);

        // React updates the textarea value first, then the cursor is restored.
        requestAnimationFrame(() => {
            editor.setSelectionRange(nextSelectionStart, nextSelectionEnd);
        });
    };

    const execute = async (type) => {
        if (!code.trim()) {
            setError("Write some code before running it.");
            return;
        }

        if (type === "submit" && !user) {
            navigate(`/signin?next=${encodeURIComponent(`/problems/${problemId}`)}`);
            return;
        }

        setExecuting(type);
        setError("");
        setResult(null);

        try {
            const body = { code, language };
            if (type === "run" && runMode === "custom") {
                body.input = customInput;
            }

            const data = await apiRequest(`/submission/${type}/${problemId}`, {
                method: "POST",
                body: JSON.stringify(body),
            });
            setResult({ ...data, action: type });

            if (type === "submit" && data.status === "accepted") {
                refreshSession().catch(() => {});
            }
        } catch (requestError) {
            setError(requestError.message);
            if (requestError.data && typeof requestError.data === "object") {
                setResult({ ...requestError.data, action: type, failed: true });
            }
        } finally {
            setExecuting("");
        }
    };

    const revealSolution = async () => {
        setSolutionLoading(true);
        setSolutionError("");

        try {
            const data = await apiRequest(`/problem/solution/${problemId}`);
            setSolutionData(data);
            setSolutionLanguage(data.solutions[0]?.language || "");
        } catch (requestError) {
            setSolutionError(requestError.message);
        } finally {
            setSolutionLoading(false);
        }
    };

    const selectedSolution = solutionData?.solutions.find(
        (solution) => solution.language === solutionLanguage,
    );

    if (loading) {
        return <div className="grid min-h-[70vh] place-items-center"><Spinner label="Loading workspace" /></div>;
    }

    if (!problem) {
        return <div className="mx-auto max-w-4xl px-4 py-16"><ErrorMessage message={error || "Problem not found."} /></div>;
    }

    return (
        <div className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5 lg:px-6 lg:py-6">
            <div className="mb-4 flex flex-col gap-4 border border-line bg-panel p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <DifficultyBadge difficulty={problem.difficulty} />
                        <Badge tone="muted">{problem.tags}</Badge>
                    </div>
                    <h1 className="mt-3 truncate text-xl font-semibold text-paper sm:text-2xl">{problem.title}</h1>
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    <span className="h-2 w-2 bg-mint" /> Guest run enabled
                </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(340px,0.8fr)_minmax(520px,1.2fr)]">
                <Panel className={`min-w-0 ${chatOpen ? "self-start xl:sticky xl:top-20" : ""}`}>
                    <div className="flex border-b border-line bg-panel-soft font-mono text-[10px] font-bold uppercase tracking-[0.12em] xl:h-[61px]">
                        <button
                            className={`border-b-2 px-4 py-4 uppercase tracking-[inherit] ${chatOpen ? "border-transparent text-muted hover:text-paper" : "border-mint text-mint"}`}
                            aria-pressed={!chatOpen}
                            onClick={() => setChatOpen(false)}
                        >
                            Problem statement
                        </button>
                        <button
                            ref={chatTab}
                            className={`flex scroll-mt-20 items-center gap-2 border-b-2 px-4 py-4 uppercase tracking-[inherit] ${chatOpen ? "border-mint text-mint" : "border-transparent text-paper hover:text-mint"}`}
                            aria-pressed={chatOpen}
                            onClick={() => setChatOpen(true)}
                        >
                            <SparklesIcon className="text-mint" size={15} /> AI chat
                        </button>
                    </div>
                    <ProblemChat
                        key={language}
                        active={chatOpen}
                        problem={problem}
                        language={language}
                        languageName={languageNames[language] || language}
                        code={code}
                    />
                    <div hidden={chatOpen} className="p-5 sm:p-6">
                        <p className="whitespace-pre-wrap text-sm leading-7 text-paper/90">{problem.description}</p>

                        <div className="mt-8">
                            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-paper">Visible test cases</h2>
                            <div className="mt-4 space-y-4">
                                {problem.visibleTestCases?.map((testCase, index) => (
                                    <div className="border border-line bg-void" key={testCase._id || index}>
                                        <div className="border-b border-line px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Example {index + 1}</div>
                                        <div className="grid gap-3 p-4 text-xs sm:grid-cols-2">
                                            <div><p className="mb-1.5 font-mono uppercase tracking-[0.1em] text-muted">Input</p><pre className="overflow-x-auto whitespace-pre-wrap font-mono text-paper">{testCase.input}</pre></div>
                                            <div><p className="mb-1.5 font-mono uppercase tracking-[0.1em] text-muted">Output</p><pre className="overflow-x-auto whitespace-pre-wrap font-mono text-mint">{testCase.output}</pre></div>
                                        </div>
                                        {testCase.explanation && <p className="border-t border-line px-4 py-3 text-xs leading-5 text-muted">{testCase.explanation}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-8 border-t border-line pt-8">
                            <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-paper">Need help?</p>
                            <h2 className="mt-3 text-lg font-semibold text-paper">Reference solution</h2>
                            <p className="mt-2 text-sm leading-6 text-muted">
                                Try the problem first. If you are stuck, reveal a complete solution that has passed every visible and hidden test case.
                            </p>

                            {!solutionData && (
                                <div className="mt-4">
                                    <Button variant="secondary" onClick={revealSolution} disabled={solutionLoading}>
                                        <CodeIcon size={16} /> {solutionLoading ? "Loading solution..." : "Reveal solution"}
                                    </Button>
                                </div>
                            )}

                            <div className="mt-4"><ErrorMessage message={solutionError} /></div>

                            {solutionData && solutionData.solutions.length === 0 && (
                                <p className="mt-4 border border-line bg-void p-4 text-sm text-muted">No reference solution has been published for this problem.</p>
                            )}

                            {solutionData && solutionData.solutions.length > 0 && (
                                <div className="mt-5 border border-line bg-void">
                                    <div className="flex flex-wrap gap-2 border-b border-line p-3">
                                        {solutionData.solutions.map((solution) => (
                                            <button
                                                className={`border px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${solutionLanguage === solution.language ? "border-mint bg-mint text-void" : "border-line text-muted hover:text-paper"}`}
                                                key={solution.language}
                                                onClick={() => setSolutionLanguage(solution.language)}
                                            >
                                                {languageNames[solution.language] || solution.language}
                                            </button>
                                        ))}
                                    </div>
                                    <pre className="max-h-[520px] overflow-auto whitespace-pre p-4 font-mono text-xs leading-6 text-mint-soft">{selectedSolution?.completeCode}</pre>
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>

                <div className="min-w-0 space-y-4">
                    <Panel>
                        <div className="flex flex-col gap-3 border-b border-line bg-panel-soft p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center justify-between gap-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                                <span className="flex items-center gap-2"><CodeIcon size={16} /> Editor</span>
                                <button
                                    className="flex min-h-9 items-center gap-2 px-2 uppercase tracking-[inherit] text-mint hover:text-mint-soft xl:hidden"
                                    onClick={() => {
                                        setChatOpen(true);
                                        chatTab.current.scrollIntoView();
                                        chatTab.current.focus({ preventScroll: true });
                                    }}
                                >
                                    <SparklesIcon size={15} /> Ask AI
                                </button>
                            </div>
                            <select
                                aria-label="Editor language"
                                className="min-h-9 border border-line bg-void px-3 font-mono text-xs text-paper focus:border-mint"
                                value={language}
                                onChange={(event) => changeLanguage(event.target.value)}
                            >
                                {languages.map((item) => <option key={item} value={item}>{languageNames[item] || item}</option>)}
                            </select>
                        </div>
                        <textarea
                            aria-label="Code editor"
                            className="block min-h-[430px] w-full resize-y bg-[#090d0a] p-4 font-mono text-[13px] leading-6 text-[#d8e4d7] caret-mint [tab-size:4] focus:outline-none sm:p-5"
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                            onKeyDown={handleEditorKeyDown}
                            spellCheck="false"
                        />
                        <div className="flex flex-col gap-3 border-t border-line p-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs leading-5 text-muted">Run is public. Submit saves your attempt and requires an account.</p>
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={() => execute("run")} disabled={Boolean(executing)}>
                                    <PlayIcon size={16} /> {executing === "run" ? "Running..." : "Run code"}
                                </Button>
                                <Button onClick={() => execute("submit")} disabled={Boolean(executing)}>
                                    <SendIcon size={16} /> {executing === "submit" ? "Judging..." : user ? "Submit" : "Sign in to submit"}
                                </Button>
                            </div>
                        </div>
                    </Panel>

                    <Panel>
                        <div className="flex border-b border-line bg-panel-soft">
                            <button
                                className={`px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${runMode === "tests" ? "border-b-2 border-mint text-mint" : "text-muted"}`}
                                onClick={() => setRunMode("tests")}
                            >
                                Visible tests
                            </button>
                            <button
                                className={`px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${runMode === "custom" ? "border-b-2 border-mint text-mint" : "text-muted"}`}
                                onClick={() => setRunMode("custom")}
                            >
                                Custom input
                            </button>
                        </div>

                        {runMode === "custom" && (
                            <textarea
                                className="block min-h-28 w-full resize-y border-b border-line bg-void p-4 font-mono text-xs text-paper focus:outline-none"
                                value={customInput}
                                onChange={(event) => setCustomInput(event.target.value)}
                                placeholder="Enter stdin for your program..."
                            />
                        )}

                        <div className="min-h-44 p-4">
                            <ErrorMessage message={error} />
                            {!result && !error && (
                                <div className="grid min-h-28 place-items-center text-center">
                                    <div><PlayIcon className="mx-auto text-muted" /><p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Run your code to see output</p></div>
                                </div>
                            )}
                            {result && (
                                <div>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className={`flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] ${result.status === "accepted" || (!result.failed && result.testCasesPassed === result.testCasesTotal) ? "text-mint" : "text-amber"}`}>
                                            <CheckIcon size={16} /> {result.message || result.errorType || "Execution finished"}
                                        </div>
                                        {typeof result.runtime === "number" && <span className="font-mono text-[10px] text-muted">{result.runtime} ms</span>}
                                    </div>
                                    {typeof result.testCasesPassed === "number" && (
                                        <p className="mt-3 font-mono text-xs text-paper">{result.testCasesPassed} / {result.testCasesTotal} test cases passed</p>
                                    )}
                                    {result.details && <pre className="mt-4 max-h-48 overflow-auto whitespace-pre-wrap border border-red-400/30 bg-red-400/10 p-3 font-mono text-xs leading-5 text-red-200">{result.details}</pre>}
                                    {result.results?.length > 0 && (
                                        <div className="mt-4 space-y-2">
                                            {result.results.map((test, index) => (
                                                <details className="border border-line bg-void" key={index} open={result.results.length === 1}>
                                                    <summary className="cursor-pointer px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                                                        Case {test.testCase} · {test.passed === true ? "passed" : test.passed === false ? "failed" : "output"}
                                                    </summary>
                                                    <div className="space-y-3 border-t border-line p-3 font-mono text-xs">
                                                        {test.expectedOutput !== undefined && <div><p className="mb-1 text-muted">Expected</p><pre className="whitespace-pre-wrap text-paper">{test.expectedOutput}</pre></div>}
                                                        {test.actualOutput !== undefined && <div><p className="mb-1 text-muted">Received</p><pre className="whitespace-pre-wrap text-mint">{test.actualOutput}</pre></div>}
                                                        {test.errorMessage && <pre className="whitespace-pre-wrap text-red-300">{test.errorMessage}</pre>}
                                                    </div>
                                                </details>
                                            ))}
                                        </div>
                                    )}
                                    {!user && result.action === "run" && (
                                        <button className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-mint" onClick={() => navigate(`/signin?next=${encodeURIComponent(`/problems/${problemId}`)}`)}>
                                            Sign in to submit this solution <ArrowRightIcon size={15} />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </Panel>
                </div>
            </div>
        </div>
    );
};

export default ProblemWorkspacePage;
