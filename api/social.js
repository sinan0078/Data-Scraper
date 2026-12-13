async function request(url, options) {
  const r = await fetch(url, { ...options, signal: AbortSignal.timeout(7500) });
  if (!r.ok) throw Object.assign(new Error(), { status: r.status });
  return r.json();
}
module.exports = async function social(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const { source } = req.query,
    q = String(req.query.q || "").trim();
  if (
    req.method !== "GET" ||
    !q ||
    q.length > 80 ||
    !["reddit", "x"].includes(source)
  )
    return res.status(400).json({ error: "Invalid source or query" });
  const {
    REDDIT_CLIENT_ID: id,
    REDDIT_CLIENT_SECRET: secret,
    REDDIT_USER_AGENT: agent,
    X_BEARER_TOKEN: x,
  } = process.env;
  if (source === "x" ? !x : !(id && secret && agent))
    return res
      .status(503)
      .json({
        error:
          (source === "x" ? "X" : "Reddit") +
          " credentials are missing in Vercel.",
      });
  try {
    if (source === "x") {
      const params = new URLSearchParams({
        query: q,
        max_results: "50",
        "tweet.fields": "public_metrics",
      });
      const result = await request(
        "https://api.x.com/2/tweets/search/recent?" + params,
        { headers: { Authorization: "Bearer " + x } },
      );
      if (result.errors && !result.data) throw Error();
      return res.json(
        (result.data || []).map((t) => [
          t.text,
          t.public_metrics.like_count,
          t.public_metrics.reply_count,
          "x:" + t.id,
        ]),
      );
    }
    const token = await request("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: {
        Authorization:
          "Basic " + Buffer.from(id + ":" + secret).toString("base64"),
        "User-Agent": agent,
      },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
    });
    if (!token.access_token) throw Error();
    const result = await request(
      "https://oauth.reddit.com/search?" +
        new URLSearchParams({ q, limit: "50", type: "link", raw_json: "1" }),
      {
        headers: {
          Authorization: "Bearer " + token.access_token,
          "User-Agent": agent,
        },
      },
    );
    return res.json(
      result.data.children.map(({ data: t }) => [
        t.title,
        t.score,
        t.num_comments,
        "reddit:" + t.id,
      ]),
    );
  } catch (e) {
    const limited = e.status === 429;
    return res
      .status(limited ? 429 : 502)
      .json({
        error: limited
          ? "Provider rate limit reached. Try later."
          : "Provider request failed. Check access, quota and query.",
      });
  }
};
