const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const Problem = require("../src/models/problem");
const redisClient = require("../src/config/redis");
const chat = require("../src/controllers/problemChat");
const { executeCode } = require("../src/utils/codeExecutor");

const problemId = "123456789012345678901234";
const problem = {
    title: "Double it",
    description: "Print twice the input.",
    difficulty: "easy",
    tags: "array",
    visibleTestCases: [{ input: "4", output: "8", explanation: "4 times 2" }],
    hiddenTestCases: [{ input: "private input" }],
    referenceSolution: [{ completeCode: "private solution" }],
};
const draft = { question: "What is wrong?", language: "javascript", code: "console.log(n + 2)" };

beforeEach(() => {
    process.env.GOOGLE_API_KEY = "fake-test-key";
});

function mockServices(t, { count = 1, record = problem, status = 200 } = {}) {
    const query = {
        select(fields) { this.fields = fields; return this; },
        lean: async () => record,
    };
    const find = t.mock.method(Problem, "findById", () => query);
    t.mock.method(redisClient, "multi", () => ({
        incr() { return this; },
        expire() { return this; },
        exec: async () => [count, true],
    }));
    const parts = [{ thought: true, text: "private reasoning" }, { text: "Try multiplying." }];
    const generate = t.mock.method(globalThis, "fetch", async () => Response.json(
        status === 200 ? { candidates: [{ content: { parts } }] } : { error: "private provider error" },
        { status },
    ));
    return { find, query, generate };
}

async function ask(overrides = {}, id = problemId) {
    const req = { ip: "127.0.0.1", params: { id }, body: { ...draft, ...overrides } };
    const res = {
        statusCode: 200,
        status(value) { this.statusCode = value; return this; },
        json(value) { this.body = value; },
    };
    await chat(req, res);
    return res;
}

test("sends the current draft, conversation and public problem fields to Gemini", async (t) => {
    const { find, query, generate } = mockServices(t);
    const history = [{ question: "Any hints?", answer: "Look at the operator." }];
    const res = await ask({ history, title: "fake problem", hiddenTestCases: ["private input"] });

    assert.deepEqual(res.body, { answer: "Try multiplying." });
    assert.equal(find.mock.calls[0].arguments[0], problemId);
    assert.equal(query.fields, "title description difficulty tags visibleTestCases");
    const [url, request] = generate.mock.calls[0].arguments;
    assert.match(url, /gemini-3\.5-flash-lite:generateContent$/);
    assert.equal(request.headers["x-goog-api-key"], "fake-test-key");
    const context = JSON.parse(JSON.parse(request.body).contents[0].parts[0].text);
    assert.deepEqual(context, {
        ...draft, history, title: problem.title, description: problem.description,
        difficulty: problem.difficulty, tags: problem.tags, examples: problem.visibleTestCases,
    });
});

test("rejects malformed requests before contacting Gemini", async (t) => {
    const { generate } = mockServices(t);
    const turn = { question: "Hint?", answer: "Try again." };
    for (const body of [
        { question: "  " }, { question: "a".repeat(2001) }, { language: "python" },
        { code: null }, { code: "a".repeat(102401) }, { history: [null] },
        { history: Array(4).fill(turn) },
    ]) {
        assert.equal((await ask(body)).statusCode, 400);
    }
    assert.equal((await ask({}, "bad-id")).statusCode, 400);
    assert.equal(generate.mock.callCount(), 0);
});

for (const [name, options, expected] of [
    ["missing problem", { record: null }, 404],
    ["sixth request in a minute", { count: 6 }, 429],
    ["missing API key", { noKey: true }, 503],
    ["Gemini quota exceeded", { status: 429 }, 429],
    ["Gemini failure", { status: 500 }, 502],
]) {
    test(name, async (t) => {
        const { generate } = mockServices(t, options);
        if (options.noKey) delete process.env.GOOGLE_API_KEY;
        const res = await ask();
        assert.equal(res.statusCode, expected);
        assert.equal(generate.mock.callCount(), options.status ? 1 : 0);
        assert.doesNotMatch(res.body.message, /private provider error|fake-test-key/);
    });
}

test("the judge does not pass the Google API key to submitted code", async () => {
    const result = await executeCode({
        language: "javascript",
        code: "console.log(typeof process.env.GOOGLE_API_KEY)",
        testCases: [{ input: "", output: "undefined" }],
    });
    assert.equal(result.testCasesPassed, 1);
});

test("a blocked response or a timeout gives a useful error without a fake answer", async (t) => {
    const { generate } = mockServices(t);
    generate.mock.mockImplementationOnce(async () => Response.json({ candidates: [] }));
    assert.equal((await ask()).statusCode, 502);

    generate.mock.mockImplementationOnce(async () => {
        throw new DOMException("Timed out", "TimeoutError");
    });
    const response = await ask();
    assert.equal(response.statusCode, 504);
    assert.equal(response.body.answer, undefined);
});
