import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { ArrowRightIcon, CodeIcon, PlusIcon, TrashIcon } from "../../components/icons";
import {
    Button,
    ErrorMessage,
    Field,
    Panel,
    SelectField,
    Spinner,
    TextAreaField,
    buttonStyles,
} from "../../components/ui";
import { Link, navigate } from "../../hooks/useRouter";

const blankProblem = {
    title: "",
    description: "",
    difficulty: "easy",
    tags: "array",
    visibleTestCases: [{ input: "", output: "", explanation: "" }],
    hiddenTestCases: [{ input: "", output: "" }],
    startCode: [{ language: "javascript", initialCode: "const fs = require(\"fs\");\nconst input = fs.readFileSync(0, \"utf8\").trim();\n\n// Write your solution here\n" }],
    referenceSolution: [{ language: "javascript", completeCode: "" }],
};

const SectionHeading = ({ number, title, description }) => (
    <div className="border-b border-line px-5 py-4 sm:px-6">
        <div className="flex items-start gap-4">
            <span className="font-mono text-xs font-bold text-amber">/{number}</span>
            <div><h2 className="font-semibold text-paper">{title}</h2><p className="mt-1 text-xs leading-5 text-muted">{description}</p></div>
        </div>
    </div>
);

const ProblemFormPage = ({ problemId }) => {
    const isEditing = Boolean(problemId);
    const [form, setForm] = useState(blankProblem);
    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!problemId) return;

        apiRequest(`/problem/admin/${problemId}`)
            .then((problem) => setForm({
                title: problem.title,
                description: problem.description,
                difficulty: problem.difficulty,
                tags: problem.tags,
                visibleTestCases: problem.visibleTestCases,
                hiddenTestCases: problem.hiddenTestCases,
                startCode: problem.startCode,
                referenceSolution: problem.referenceSolution,
            }))
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, [problemId]);

    const updateField = (event) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const updateArrayItem = (arrayName, index, field, value) => {
        setForm((current) => ({
            ...current,
            [arrayName]: current[arrayName].map((item, itemIndex) => (
                itemIndex === index ? { ...item, [field]: value } : item
            )),
        }));
    };

    const addArrayItem = (arrayName, newItem) => {
        setForm((current) => ({ ...current, [arrayName]: [...current[arrayName], newItem] }));
    };

    const removeArrayItem = (arrayName, index) => {
        setForm((current) => ({
            ...current,
            [arrayName]: current[arrayName].filter((_, itemIndex) => itemIndex !== index),
        }));
    };

    const cleanPayload = () => ({
        title: form.title,
        description: form.description,
        difficulty: form.difficulty,
        tags: form.tags,
        visibleTestCases: form.visibleTestCases.map(({ input, output, explanation }) => ({ input, output, explanation })),
        hiddenTestCases: form.hiddenTestCases.map(({ input, output }) => ({ input, output })),
        startCode: form.startCode.map(({ language, initialCode }) => ({ language, initialCode })),
        referenceSolution: form.referenceSolution.map(({ language, completeCode }) => ({ language, completeCode })),
    });

    const saveProblem = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        try {
            await apiRequest(isEditing ? `/problem/update/${problemId}` : "/problem/create", {
                method: isEditing ? "PUT" : "POST",
                body: JSON.stringify(cleanPayload()),
            });
            navigate("/admin/problems");
        } catch (requestError) {
            const details = requestError.data?.details ? ` ${requestError.data.details}` : "";
            setError(`${requestError.message}${details}`);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="grid min-h-[65vh] place-items-center"><Spinner label="Loading problem editor" tone="amber" /></div>;
    }

    return (
        <form onSubmit={saveProblem}>
            <div className="flex flex-col gap-5 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-amber"><CodeIcon /> Problem editor</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">{isEditing ? "Update challenge" : "Create a challenge"}</h1>
                    <p className="mt-2 text-sm text-muted">Keep the statement clear, include visible examples, and test the reference solution before publishing.</p>
                </div>
                <div className="flex gap-2">
                    <Link className={buttonStyles("adminSecondary")} to="/admin/problems">Cancel</Link>
                    <Button variant="admin" type="submit" disabled={saving}><ArrowRightIcon /> {saving ? "Validating..." : isEditing ? "Save changes" : "Validate & publish"}</Button>
                </div>
            </div>

            <div className="mt-6"><ErrorMessage message={error} /></div>

            <div className="mt-6 space-y-6">
                <Panel>
                    <SectionHeading number="01" title="Problem details" description="The user-facing title, prompt, difficulty, and topic." />
                    <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-2">
                        <Field className="lg:col-span-2" label="Title" name="title" value={form.title} onChange={updateField} required placeholder="Add Two Numbers" />
                        <div className="lg:col-span-2"><TextAreaField label="Description" name="description" value={form.description} onChange={updateField} required rows={7} placeholder="Describe the input, expected output, and constraints in plain language..." /></div>
                        <SelectField label="Difficulty" name="difficulty" value={form.difficulty} onChange={updateField}>
                            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                        </SelectField>
                        <SelectField label="Topic" name="tags" value={form.tags} onChange={updateField}>
                            <option value="array">Array</option><option value="linkedList">Linked list</option><option value="graph">Graph</option><option value="dp">Dynamic programming</option>
                        </SelectField>
                    </div>
                </Panel>

                <Panel>
                    <SectionHeading number="02" title="Visible test cases" description="These examples are shown to users and used when they click Run." />
                    <div className="space-y-5 p-5 sm:p-6">
                        {form.visibleTestCases.map((testCase, index) => (
                            <div className="border border-line bg-void p-4" key={testCase._id || index}>
                                <div className="mb-4 flex items-center justify-between"><p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber">Visible case {index + 1}</p>{form.visibleTestCases.length > 1 && <Button variant="danger" className="min-h-8 px-2" onClick={() => removeArrayItem("visibleTestCases", index)}><TrashIcon size={14} /></Button>}</div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <TextAreaField className="font-mono" label="Input" rows={4} value={testCase.input} onChange={(event) => updateArrayItem("visibleTestCases", index, "input", event.target.value)} required />
                                    <TextAreaField className="font-mono" label="Expected output" rows={4} value={testCase.output} onChange={(event) => updateArrayItem("visibleTestCases", index, "output", event.target.value)} required />
                                    <div className="md:col-span-2"><TextAreaField label="Explanation" rows={3} value={testCase.explanation} onChange={(event) => updateArrayItem("visibleTestCases", index, "explanation", event.target.value)} required /></div>
                                </div>
                            </div>
                        ))}
                        <Button variant="adminSecondary" onClick={() => addArrayItem("visibleTestCases", { input: "", output: "", explanation: "" })}><PlusIcon /> Add visible case</Button>
                    </div>
                </Panel>

                <Panel>
                    <SectionHeading number="03" title="Hidden test cases" description="These are used only during submission and are never returned to users." />
                    <div className="space-y-5 p-5 sm:p-6">
                        {form.hiddenTestCases.map((testCase, index) => (
                            <div className="border border-line bg-void p-4" key={testCase._id || index}>
                                <div className="mb-4 flex items-center justify-between"><p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-amber">Hidden case {index + 1}</p><Button variant="danger" className="min-h-8 px-2" onClick={() => removeArrayItem("hiddenTestCases", index)}><TrashIcon size={14} /></Button></div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <TextAreaField className="font-mono" label="Input" rows={4} value={testCase.input} onChange={(event) => updateArrayItem("hiddenTestCases", index, "input", event.target.value)} required />
                                    <TextAreaField className="font-mono" label="Expected output" rows={4} value={testCase.output} onChange={(event) => updateArrayItem("hiddenTestCases", index, "output", event.target.value)} required />
                                </div>
                            </div>
                        ))}
                        <Button variant="adminSecondary" onClick={() => addArrayItem("hiddenTestCases", { input: "", output: "" })}><PlusIcon /> Add hidden case</Button>
                    </div>
                </Panel>

                <Panel>
                    <SectionHeading number="04" title="Starter code" description="Users receive this editable code when they choose the matching language." />
                    <div className="space-y-5 p-5 sm:p-6">
                        {form.startCode.map((starter, index) => (
                            <div className="border border-line bg-void p-4" key={starter._id || index}>
                                <div className="mb-4 flex items-end justify-between gap-4">
                                    <div className="w-full max-w-xs"><SelectField label={`Language ${index + 1}`} value={starter.language} onChange={(event) => updateArrayItem("startCode", index, "language", event.target.value)}><option value="javascript">JavaScript</option><option value="c++">C++</option><option value="java">Java</option></SelectField></div>
                                    {form.startCode.length > 1 && <Button variant="danger" className="min-h-11 px-3" onClick={() => removeArrayItem("startCode", index)}><TrashIcon size={15} /></Button>}
                                </div>
                                <TextAreaField className="min-h-64 font-mono text-xs leading-5" label="Initial code" value={starter.initialCode} onChange={(event) => updateArrayItem("startCode", index, "initialCode", event.target.value)} required spellCheck="false" />
                            </div>
                        ))}
                        <Button variant="adminSecondary" onClick={() => addArrayItem("startCode", { language: "c++", initialCode: "" })}><PlusIcon /> Add language starter</Button>
                    </div>
                </Panel>

                <Panel>
                    <SectionHeading number="05" title="Reference solutions" description="Every full program below is executed against every visible and hidden case before the problem is saved." />
                    <div className="space-y-5 p-5 sm:p-6">
                        {form.referenceSolution.map((solution, index) => (
                            <div className="border border-amber/30 bg-amber/5 p-4" key={solution._id || index}>
                                <div className="mb-4 flex items-end justify-between gap-4">
                                    <div className="w-full max-w-xs"><SelectField label={`Solution language ${index + 1}`} value={solution.language} onChange={(event) => updateArrayItem("referenceSolution", index, "language", event.target.value)}><option value="javascript">JavaScript</option><option value="c++">C++</option><option value="java">Java</option></SelectField></div>
                                    {form.referenceSolution.length > 1 && <Button variant="danger" className="min-h-11 px-3" onClick={() => removeArrayItem("referenceSolution", index)}><TrashIcon size={15} /></Button>}
                                </div>
                                <TextAreaField className="min-h-72 font-mono text-xs leading-5" label="Complete working program" value={solution.completeCode} onChange={(event) => updateArrayItem("referenceSolution", index, "completeCode", event.target.value)} required spellCheck="false" />
                            </div>
                        ))}
                        <Button variant="adminSecondary" onClick={() => addArrayItem("referenceSolution", { language: "c++", completeCode: "" })}><PlusIcon /> Add reference solution</Button>
                    </div>
                </Panel>
            </div>

            <div className="sticky bottom-0 mt-6 flex flex-col gap-3 border border-line bg-panel/95 p-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-muted">Saving may take a few seconds because the backend compiles and tests each reference solution.</p>
                <Button variant="admin" type="submit" disabled={saving}><ArrowRightIcon /> {saving ? "Validating reference code..." : isEditing ? "Save changes" : "Validate & publish"}</Button>
            </div>
        </form>
    );
};

export default ProblemFormPage;
