const test = require("node:test"),
  assert = require("node:assert/strict"),
  social = require("../api/social");
test("provider errors, OAuth and search mapping", async (t) => {
  const run = async (source) => {
    const res = {
      code: 200,
      setHeader() {},
      status(n) {
        this.code = n;
        return this;
      },
      json(body) {
        this.body = body;
      },
    };
    await social({ method: "GET", query: { source, q: "test" } }, res);
    return res;
  };
  delete process.env.X_BEARER_TOKEN;
  assert.equal((await run("x")).code, 503);
  Object.assign(process.env, {
    X_BEARER_TOKEN: "test",
    REDDIT_CLIENT_ID: "id",
    REDDIT_CLIENT_SECRET: "secret",
    REDDIT_USER_AGENT: "agent",
  });
  const results = [
    {
      data: [
        {
          text: "Excellent",
          id: "1",
          public_metrics: { like_count: 4, reply_count: 2 },
        },
      ],
    },
    { access_token: "token" },
    {
      data: {
        children: [
          { data: { title: "Bad", score: 2, num_comments: 1, id: "abc" } },
        ],
      },
    },
  ];
  t.mock.method(global, "fetch", async () =>
    results.length
      ? Response.json(results.shift())
      : new Response(null, { status: 429 }),
  );
  assert.deepEqual((await run("x")).body, [["Excellent", 4, 2, "x:1"]]);
  assert.deepEqual((await run("reddit")).body, [["Bad", 2, 1, "reddit:abc"]]);
  assert.equal((await run("x")).code, 429);
});
