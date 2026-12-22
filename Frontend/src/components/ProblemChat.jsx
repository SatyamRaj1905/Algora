import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api/client";
import { ArrowRightIcon, CodeIcon, SendIcon, SparklesIcon, TrashIcon } from "./icons";
import { ErrorMessage, Spinner } from "./ui";

const suggestions = [
    "Give me a hint",
    "Find a bug in my code",
    "Explain the complexity",
];

// Render snippets as text so model output can never inject HTML.
const Answer = ({ text }) => text.split("```").map((part, index) => {
    if (index % 2 === 1) {
        return (
            <pre key={index} tabIndex={0} className="my-3 overflow-x-auto border border-line bg-void p-3 font-mono text-xs leading-5 text-mint-soft">
                <code>{part.replace(/^[\w+#.-]*\n/, "").trimEnd()}</code>
            </pre>
        );
    }

    return (
        <span key={index} className="whitespace-pre-wrap">
            {part.split("`").map((piece, i) => i % 2 === 1
                ? <code key={i} className="font-mono text-[13px] text-mint-soft">{piece}</code>
                : piece)}
        </span>
    );
});

const ProblemChat = ({ active, problem, language, languageName, code }) => {
    const [turns, setTurns] = useState([]);
    const [draft, setDraft] = useState("");
    const [pending, setPending] = useState("");
    const [error, setError] = useState("");
    const input = useRef(null);
    const log = useRef(null);
    const request = useRef(null);

    useEffect(() => () => request.current?.abort(), []);

    // Show the start of the reply even when the question fills the screen.
    useEffect(() => {
        const list = log.current;
        const turn = list?.lastElementChild;
        if (!turn) return;
        const reply = turn.lastElementChild;
        list.scrollTop = Math.max(turn.offsetTop - 16, reply.offsetTop - list.clientHeight / 3);
    }, [active, turns, pending]);

    const send = async (event) => {
        event.preventDefault();
        const question = draft.trim();
        if (!question || pending) return;

        setError("");
        setPending(question);
        setDraft("");
        request.current = new AbortController();
        try {
            const { answer } = await apiRequest(`/problem/chat/${problem._id}`, {
                method: "POST",
                body: JSON.stringify({ question, language, code, history: turns.slice(-3) }),
                signal: request.current.signal,
            });
            setTurns([...turns, { question, answer }]);
        } catch (err) {
            if (err.name === "AbortError") return;
            setError(err.status ? err.message : "Couldn't reach the server. Check your connection and try again.");
            setDraft(question);
        } finally {
            setPending("");
        }
    };

    const clear = () => {
        setTurns([]);
        setDraft("");
        setError("");
        input.current.focus();
    };

    if (!active) return null;

    const messages = pending ? [...turns, { question: pending }] : turns;

    return (
        <section className="flex h-[clamp(410px,64dvh,540px)] flex-col xl:h-[clamp(410px,100dvh-285px,495px)]" aria-label="AI chat">
            <div className="flex min-h-12 items-center gap-2 border-b border-line px-4 text-xs text-muted">
                <CodeIcon className="shrink-0 text-mint" size={16} />
                <span className="shrink-0 font-mono text-paper">{languageName}</span>
                <span>·</span>
                <span className="truncate">{problem.title}</span>
                {(turns.length > 0 || error) && (
                    <button
                        className="ml-auto flex min-h-10 shrink-0 items-center gap-1.5 hover:text-paper disabled:opacity-50"
                        disabled={Boolean(pending)}
                        onClick={clear}
                        aria-label="Clear chat"
                    >
                        <TrashIcon size={14} /> Clear
                    </button>
                )}
            </div>

            {messages.length === 0 ? (
                <div className="flex flex-1 flex-col justify-center-safe gap-3 overflow-y-auto px-4 py-3 sm:gap-4 sm:px-6">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-paper"><SparklesIcon className="text-mint" size={20} /> Ask about your code</h2>
                    <div className="space-y-2">
                        {suggestions.map((suggestion) => (
                            <button
                                key={suggestion}
                                className="flex w-full items-center justify-between gap-3 border border-line bg-panel-soft px-3 py-2.5 text-left text-sm text-paper transition hover:border-mint/50 hover:text-mint sm:py-3"
                                onClick={() => {
                                    setDraft(suggestion);
                                    input.current.focus();
                                }}
                            >
                                {suggestion} <ArrowRightIcon className="shrink-0 text-mint" size={15} />
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div ref={log} role="log" tabIndex={0} aria-label="Conversation" className="relative flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 text-sm leading-6 [overflow-wrap:anywhere] sm:px-5">
                    {messages.map(({ question, answer }, index) => (
                        <div className="space-y-4" key={index}>
                            <p className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap border border-line bg-panel-soft px-3 py-2">{question}</p>
                            {answer ? (
                                <div>
                                    <p className="mb-1 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-mint">
                                        <SparklesIcon size={15} /> Algora AI
                                    </p>
                                    <Answer text={answer} />
                                </div>
                            ) : <Spinner label="Reading your code" />}
                        </div>
                    ))}
                </div>
            )}

            <form onSubmit={send} className="space-y-3 border-t border-line p-3 sm:p-4">
                <ErrorMessage message={error} />
                <div className="flex items-end gap-2 border border-line bg-void p-2 focus-within:border-mint">
                    <textarea
                        ref={input}
                        aria-label="Ask about your code"
                        className="min-w-0 flex-1 resize-none bg-transparent p-1 text-base leading-6 text-paper caret-mint placeholder:text-muted focus:outline-none sm:text-sm"
                        placeholder={pending ? "Waiting for a reply…" : "Ask a question…"}
                        rows={2}
                        maxLength={2000}
                        value={draft}
                        readOnly={Boolean(pending)}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                                event.preventDefault();
                                event.currentTarget.form.requestSubmit();
                            }
                        }}
                    />
                    <button
                        className="grid h-10 w-10 place-items-center bg-mint text-void hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={!draft.trim() || Boolean(pending)}
                        aria-label="Send question"
                        title="Send question (Enter)"
                    >
                        <SendIcon size={17} />
                    </button>
                </div>
            </form>
        </section>
    );
};

export default ProblemChat;
