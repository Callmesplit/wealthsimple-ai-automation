# WealthSimple | AI-Powered Social Media Growth Automation

A human-in-the-loop automation project that turns public financial education conversations into source-linked engagement drafts, maintains a research database, and supports scheduled original content publishing and performance reporting.

**Portfolio status:** The deployed n8n workflow was manually tested with X API retrieval, AI analysis, Google Sheets storage and Telegram delivery. This repository documents that implementation and includes reconstructed reference logic plus two sanitized, inactive n8n workflow templates derived from the actual exports. Live data and production identifiers are excluded. Scheduled end-to-end runs and failure alert delivery are not independently verified here.

## Problem

A publishing-only workflow was unable to reliably retrieve recent competitor posts. The solution separates public-post discovery from publishing and adds source validation, deduplication, human review and operational monitoring.

## Architecture

```mermaid
flowchart TD
    S[Daily schedule] --> X[X API recent search]
    X --> N[Normalize and deduplicate]
    N --> B[Batch research]
    B --> A[AI analysis]
    A --> V[Validate against source records]
    V --> G[Google Sheets upsert]
    G --> T[Telegram notification]
    G -. Optional enhancement .-> D[Cross-run duplicate filter]
    D -.-> T
    T --> H[Human review and manual reply on X]
    G --> R[ChatGPT research and reporting]
    M[Metricool] --> R
    R --> P[Original content scheduling via Metricool]
    E[n8n Error Trigger] --> F[Telegram failure alert]
```

## Stack

| Component | Purpose |
| --- | --- |
| n8n | Orchestration, scheduling, error handling |
| X API v2 | Read public posts and available engagement metrics |
| JavaScript | Data normalization, source matching, deduplication |
| OpenAI | Research and original draft generation |
| Google Sheets | Private recommendation queue keyed by post ID and type |
| Telegram Bot API | Review notifications and error alerts |
| Metricool | Original content publishing and account analytics |
| ChatGPT scheduled tasks | Morning research, afternoon engagement review and evening reporting |

## Implementation highlights

- Five grouped searches target 20 creators, with a 48-hour lookback and at most 100 returned posts per configured run. Targeted accounts are not the same as accounts with returned posts.
- Post IDs remain strings; absent metrics remain null rather than zero.
- Drafts are matched to the retrieved source ID and URL. Source validation is not a substitute for human review of the original post.
- Spreadsheet upserts use a deterministic `type_postId` key. A cross-execution notification filter is recommended to reduce repeated Telegram alerts; the supplied export did not contain that node.
- Research and publishing are separate. Replies and quote posts are drafted for human review; no unsolicited automated replies, follows, likes or DMs are sent.
- Dedicated error workflow routes execution failures to the operator.

## Evidence from development

A recorded manual test of the expanded workflow processed 95 posts and produced 12 recommendation rows. A later spreadsheet read confirmed 10 replies and two quote drafts in that latest batch, covering eight distinct creators represented in those recommendations. These are development observations, not follower-growth or engagement outcomes. The portfolio does not claim the target of 1,000 followers was achieved.

## Run the reference logic

Requires Node.js 18+; no dependencies or API credentials are required for the synthetic unit tests.

```bash
npm test
```

The modules in `src/` are pure reference implementations, not directly executable n8n nodes. See [implementation guide](docs/implementation.md) for the deployed node structure, [research prompt](docs/research-prompt.md) for the AI contract, and [security notes](docs/security.md) before importing or sharing workflow exports.

## Importable workflow templates

- [Research workflow (10 nodes)](workflows/wealthsimple-x-research.json)
- [Error alert workflow (2 nodes)](workflows/wealthsimple-error-alerts.json)
- [Export review and import checklist](docs/workflow-review.md)

Both templates are inactive and require reconnecting credentials, replacing spreadsheet and chat ID placeholders, and assigning the error workflow in n8n settings. The portfolio copy corrects the exported `start.fields` query parameter to `start_time` and the whitespace-padded matching key to `key`. The error notification omits raw error text and private instance links. The source exports are not committed. No live workflow was modified or executed by this repository update. Import and runtime compatibility must still be tested.

## Planned improvements

Persist original post text, creation time and batch-level coverage; add creator discovery; improve notification delivery tracking and distinguish failed deliveries from completed notifications; verify first scheduled runs and measure growth from comparable analytics snapshots.

## Disclaimer

This is a portfolio automation project, not an investment advisory service or an official affiliation with any financial institution. Financial content requires factual review before publication.
