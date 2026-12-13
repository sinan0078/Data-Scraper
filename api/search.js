module.exports = async function search(req, res) {
  const q = String(req.query.q || "").trim();
  if (!q || q.length > 80)
    return res.status(400).json({ error: "Enter 1–80 characters" });
  try {
    const response = await fetch(
      "https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=50&query=" +
        encodeURIComponent(q),
      { signal: AbortSignal.timeout(7000) },
    );
    if (!response.ok) throw Error();
    const { hits } = await response.json();
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.json(
      hits.map((h) => [
        h.title,
        h.points || 0,
        h.num_comments || 0,
        h.objectID,
      ]),
    );
  } catch {
    res.status(502).json({ error: "Search unavailable" });
  }
};
