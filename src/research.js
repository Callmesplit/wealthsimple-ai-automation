/** Reference logic reconstructed from the n8n implementation. */
export function buildQueries(groups, now = new Date()) {
  const start_time = new Date(now.getTime() - 48 * 3600_000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  return groups.map((accounts, index) => ({
    group: index + 1, accounts, start_time,
    query: `(${accounts.map(a => `from:${a}`).join(' OR ')}) -is:retweet -is:reply lang:en`,
  }));
}

export function normalize(responses) {
  const seen = new Set();
  const result = [];
  for (const response of responses) {
    const users = new Map((response.includes?.users ?? []).map(u => [u.id, u]));
    for (const tweet of response.data ?? []) {
      // X IDs must arrive as strings; numeric conversion may lose precision.
      if (typeof tweet.id !== 'string' || seen.has(tweet.id)) continue;
      const author = users.get(tweet.author_id);
      const m = tweet.public_metrics ?? {};
      seen.add(tweet.id);
      result.push({ tweet_id: tweet.id, author: author?.name ?? null,
        username: author?.username ?? null, text: tweet.text,
        created_at: tweet.created_at ?? null,
        url: author?.username ? `https://x.com/${author.username}/status/${tweet.id}` : null,
        likes: m.like_count ?? null, replies: m.reply_count ?? null,
        reposts: m.retweet_count ?? null, quotes: m.quote_count ?? null,
        bookmarks: m.bookmark_count ?? null, impressions: m.impression_count ?? null });
    }
  }
  return result;
}

export function validateRecommendations(report, tweets, now = new Date()) {
  const rows = [], seen = new Set();
  function add(type, source, draft, reason) {
    if (!source?.url || typeof draft !== 'string' || !draft.trim()) return;
    // A simple length guard, not the complete X weighted-length algorithm.
    if ([...draft].length > 280) return;
    const key = `${type}_${source.tweet_id}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ key, research_date: now.toISOString(), type, tweet_id: source.tweet_id,
      author: source.author, username: source.username, original_url: source.url,
      draft: draft.trim(), reason: typeof reason === 'string' ? reason : '',
      likes: source.likes, replies: source.replies, reposts: source.reposts,
      impressions: source.impressions, bookmarks: source.bookmarks });
  }
  for (const r of (Array.isArray(report.recommended_replies) ? report.recommended_replies : []).slice(0, 10)) {
    const source = tweets.find(t => t.tweet_id === r.tweet_id && t.url === r.original_url);
    add('Reply', source, r.suggested_reply, r.reason_selected);
  }
  for (const q of (Array.isArray(report.quote_posts) ? report.quote_posts : []).slice(0, 2)) {
    add('Quote', tweets.find(t => t.url === q.original_url), q.suggested_quote, 'Educational commentary');
  }
  return rows;
}

export function latestByKey(rows) {
  const map = new Map();
  for (const row of rows) {
    if (!row.key) continue;
    if (!map.has(row.key) || row.research_date >= map.get(row.key).research_date) map.set(row.key, row);
  }
  return [...map.values()];
}
