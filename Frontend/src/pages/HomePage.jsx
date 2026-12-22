import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { ArrowRightIcon, CheckIcon, CodeIcon, PlayIcon, SendIcon, SparklesIcon, TerminalIcon } from "../components/icons";
import { Badge, DifficultyBadge, Panel, buttonStyles } from "../components/ui";
import { Link } from "../hooks/useRouter";

const workflow = [
    {
        number: "01",
        title: "Choose a problem",
        text: "Browse the full problem library without creating an account.",
        icon: CodeIcon,
    },
    {
        number: "02",
        title: "Run your idea",
        text: "Write code and test it against visible cases while you explore.",
        icon: PlayIcon,
    },
    {
        number: "03",
        title: "Ask AI for a hint",
        text: "Ask Gemini why a test might fail or how to speed up a loop.",
        icon: SparklesIcon,
    },
    {
        number: "04",
        title: "Submit & improve",
        text: "Sign in when you are ready to save attempts and climb the board.",
        icon: SendIcon,
    },
];

const HomePage = () => {
    const [problems, setProblems] = useState([]);
    const featuredProblems = problems.slice(0, 3);
    const chatProblem = problems.find((problem) => problem.difficulty === "easy") || problems[0];

    useEffect(() => {
        apiRequest("/problem/getAllProblem")
            .then(setProblems)
            .catch(() => setProblems([]));
    }, []);

    return (
        <div className="overflow-hidden">
            <section className="relative border-b border-line">
                <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(183,255,90,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(183,255,90,0.07)_1px,transparent_1px)] [background-size:38px_38px]" />
                <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-20">
                    <div>
                        <Badge><span className="mr-2 h-1.5 w-1.5 animate-pulse bg-mint" /> Practice system online</Badge>
                        <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-paper sm:text-6xl lg:text-7xl">
                            Less noise.
                            <span className="block text-mint">Better logic.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
                            Run your code against test cases. When you get stuck, ask Gemini for a hint based on the problem and your latest code.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link className={buttonStyles("primary", "min-h-12 px-5")} to="/problems">
                                Explore problems <ArrowRightIcon />
                            </Link>
                            {chatProblem ? (
                                <Link className={buttonStyles("secondary", "min-h-12 px-5")} to={`/problems/${chatProblem._id}?tab=ai`}>
                                    <SparklesIcon className="text-mint" /> Try AI chat
                                </Link>
                            ) : (
                                <Link className={buttonStyles("secondary", "min-h-12 px-5")} to="/signup">
                                    Create free account
                                </Link>
                            )}
                        </div>
                        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted">
                            {["Practice as a guest", "Get hints in the editor", "Track your progress"].map((item) => (
                                <span className="flex items-center gap-2" key={item}><CheckIcon className="text-mint" size={15} /> {item}</span>
                            ))}
                        </div>
                    </div>

                    <div className="relative mx-auto w-full min-w-0 max-w-xl lg:mx-0 lg:justify-self-end">
                        <div className="absolute -inset-4 bg-mint/5 blur-3xl lg:-inset-8" />
                        <Panel className="relative shadow-[12px_12px_0_rgba(183,255,90,0.08)]">
                            <div className="flex items-center justify-between border-b border-line px-4 py-3">
                                <div className="flex gap-1.5"><span className="h-2 w-2 bg-red-400" /><span className="h-2 w-2 bg-amber" /><span className="h-2 w-2 bg-mint" /></div>
                                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">two-sum.js</span>
                            </div>
                            <div className="overflow-x-auto px-4 py-5 font-mono text-[10px] leading-6 min-[360px]:text-[11px] sm:px-6 sm:text-sm sm:leading-6">
                                <p><span className="text-[#c792ea]">const</span> <span className="text-mint-soft">twoSum</span> = (nums, target) ={">"} {"{"}</p>
                                <p className="pl-4"><span className="text-[#c792ea]">const</span> seen = <span className="text-[#82aaff]">new</span> Map();</p>
                                <p className="pl-4"><span className="text-[#c792ea]">for</span> (<span className="text-[#c792ea]">let</span> i = <span className="text-amber">0</span>; i {"<"} nums.length; i++) {"{"}</p>
                                <p className="pl-8"><span className="text-[#c792ea]">const</span> need = target - nums[i];</p>
                                <p className="-mx-4 bg-mint/10 pl-12 shadow-[inset_2px_0_var(--color-mint)] sm:-mx-6 sm:pl-14"><span className="text-[#c792ea]">if</span> (seen.has(need))</p>
                                <p className="pl-12"><span className="text-[#c792ea]">return</span> [seen.get(need), i];</p>
                                <p className="pl-8">seen.set(nums[i], i);</p>
                                <p className="pl-4">{"}"}</p>
                                <p>{"}"};</p>
                            </div>
                            <div className="flex items-center justify-between border-t border-line bg-void px-4 py-3">
                                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-mint"><span className="h-1.5 w-1.5 bg-mint" /> 8 / 8 passed</span>
                                <span className="font-mono text-[10px] text-muted">42 ms</span>
                            </div>
                            <div className="border-t border-line bg-panel-soft p-4 sm:px-6 sm:py-5">
                                <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-mint">
                                    <SparklesIcon size={16} /> AI chat example
                                </p>
                                <p className="mt-3 font-medium text-paper">Why check the map before adding the number?</p>
                                <p className="mt-1.5 text-sm leading-6 text-muted">
                                    Each pair needs two different indices. If the target is <code className="text-mint-soft">6</code>, adding <code className="text-mint-soft">3</code> first would let it match itself.
                                </p>
                            </div>
                        </Panel>
                    </div>
                </div>
            </section>

            <section className="border-b border-line bg-panel py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-mint">How it works</p>
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">Think in Logic. Prove It in Code.</h2>
                    </div>
                    <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
                        {workflow.map((item) => {
                            const ItemIcon = item.icon;
                            return (
                                <div className="border-b border-r border-line p-6 sm:p-8" key={item.number}>
                                    <div className="flex items-center justify-between">
                                        <span className="grid h-10 w-10 place-items-center border border-mint/30 bg-mint/10 text-mint"><ItemIcon /></span>
                                        <span className="font-mono text-xs text-muted">/{item.number}</span>
                                    </div>
                                    <h3 className="mt-7 text-lg font-semibold text-paper">{item.title}</h3>
                                    <p className="mt-3 text-sm leading-6 text-muted">{item.text}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="border-b border-line py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-mint">Latest challenges</p>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">Pick your next problem.</h2>
                        </div>
                        <Link className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-mint hover:text-mint-soft" to="/problems">
                            View full library <ArrowRightIcon size={16} />
                        </Link>
                    </div>

                    <div className="mt-9 grid gap-4 lg:grid-cols-3">
                        {featuredProblems.length > 0 ? featuredProblems.map((problem, index) => (
                            <Link className="group border border-line bg-panel p-5 transition hover:-translate-y-1 hover:border-mint/50" key={problem._id} to={`/problems/${problem._id}`}>
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-[10px] text-muted">#{String(index + 1).padStart(2, "0")}</span>
                                    <DifficultyBadge difficulty={problem.difficulty} />
                                </div>
                                <h3 className="mt-8 text-lg font-semibold text-paper group-hover:text-mint">{problem.title}</h3>
                                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                                    <Badge tone="muted">{problem.tags}</Badge>
                                    <ArrowRightIcon className="text-muted group-hover:text-mint" />
                                </div>
                            </Link>
                        )) : (
                            <Panel className="p-6 lg:col-span-3">
                                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">No problems have been published yet. An admin can add the first challenge from the console.</p>
                            </Panel>
                        )}
                    </div>
                </div>
            </section>

            <section className="bg-mint py-14 text-void sm:py-16">
                <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                    <div className="flex items-start gap-4">
                        <TerminalIcon className="mt-1 hidden sm:block" size={32} />
                        <div>
                            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]">Your next accepted solution starts here.</p>
                            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Ready to enter the arena?</h2>
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link className={buttonStyles("secondary", "min-h-12 border-void bg-void text-paper hover:bg-panel")} to="/signup">Create account</Link>
                        <Link className={buttonStyles("ghost", "min-h-12 border border-void/30 text-void hover:border-void hover:text-void")} to="/signin">Sign in</Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
