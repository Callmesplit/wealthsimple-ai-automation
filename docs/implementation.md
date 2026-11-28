# Implementation and reproduction

## Main workflow

Manual Trigger / Schedule Trigger → Build Search Queries (Code) → HTTP Request → Normalize Posts (Code) → Prepare Research Batch (Code) → Message a Model → Validate Research Output (Code) → Google Sheets Append or Update Row → Telegram Send Message. The reviewed export does not include the optional Remove Duplicates node; add it before Telegram if desired.

1. Create private credentials in n8n for X bearer authentication, OpenAI, Google Sheets and Telegram. Do not hard-code or commit them.
2. Build five groups of four relevant public creator handles. Use `src/research.js` as a reference for the grouped query and 48-hour window.
3. HTTP Request: GET `https://api.x.com/2/tweets/search/recent`. Set `query` and `start_time` from input expressions, `max_results=20`, `tweet.fields=created_at,public_metrics,author_id`, `expansions=author_id`, `user.fields=username,name`. X API billing and permissions apply. No write access is required for research.
4. Normalize the returned API responses into one item per post, then batch all items for AI analysis. Reference logic is in `src/research.js`; adapt inputs/outputs to n8n's Code node item format.
5. Use `docs/research-prompt.md` to generate a structured report. Parse JSON, reject malformed output, match recommendations against source data, and never accept model-invented metrics.
6. Create a private `Engagement` sheet with these exact headers (no leading/trailing whitespace):

```text
key,research_date,type,tweet_id,author,username,original_url,draft,reason,likes,replies,reposts,impressions,bookmarks
```

Format tweet_id as text. Use Append or Update Row, match on `key`. Refresh node mapping after schema changes.
7. Optional enhancement: remove items processed in previous executions by `key` before Telegram notification. A persistent delivered-state ledger would improve retry semantics; the current filter can mark an item before delivery succeeds.
8. Send each draft, its creator, source URL and available metrics to a private Telegram chat. Add an inline URL button to open the original post. The operator reviews and manually posts appropriate replies or quotes.
9. Set the workflow timezone to Africa/Lagos and schedule at 05:30. Unpin test data before publishing the workflow.

## Reporting and publishing

Separate ChatGPT scheduled tasks read the private spreadsheet and Metricool at 06:00, 14:00 and 21:00 WAT. Original posts are scheduled at 07:30, 12:30 and 20:00 WAT with timezone conversion, calendar checks and readback verification. Threads and quotes remain manual if native publishing support is unavailable. A missing value is never presented as zero.

## Error workflow

Create a separate workflow with Error Trigger → Telegram Send Message. Associate it with the main workflow in n8n settings. Include workflow name and last executed node; the sanitized template omits raw error text and links to private instance details. Never expose credentials or raw request headers in alerts. Test with a separate non-production workflow rather than deliberately failing the live research job.

## Known issues addressed

- Whitespace-padded spreadsheet headers led to extra columns and duplicate records. Corrected headers, retained newest record per key, backed up originals and refreshed the n8n mapping. The subsequent node test was reported successful by the operator, but the later export still contained a trailing tab in the matching key. Corrected in the portfolio template; verify the deployed workflow separately.
- Competitor profile analytics were available in Metricool while individual competitor posts were missing. X API read access provided an alternative research source.

## Verification checklist

- Run `npm test` for the local reference logic.
- Test each n8n node with synthetic or authorized test data; avoid redundant billable API calls.
- Verify exact sheet headers, upsert key and text post IDs.
- Confirm actual scheduled run completes, delivers Telegram messages, and is visible in the report.
- Confirm failure alerts with a non-production test.
- Record actual creator coverage and do not claim results based solely on search configuration.
