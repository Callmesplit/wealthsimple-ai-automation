# Workflow export review

The two user-provided exports were inspected and reconstructed as sanitized portfolio templates. The node counts and connection topology are preserved: research (10 nodes), error alerts (2 nodes). These are not byte-identical production backups.

## Privacy and safety changes

- Removed credential references, webhook IDs, workflow/version/instance metadata and production error-workflow association.
- Replaced node IDs with synthetic UUIDs and destination identifiers with placeholders.
- Removed cached private spreadsheet names/links and private instance URL. The generic Engagement sheet name is retained.
- Removed raw error-message text from the error alert template to avoid leaking tokens, headers or request details in alerts.
- Set both workflows inactive; no pinned execution data or actual retrieved posts are included.
- Disabled n8n attribution in Telegram messages in the template.

## Configuration issues observed in the uploaded export

| Issue | Portfolio template treatment | Production action |
| --- | --- | --- |
| HTTP query parameter `start.fields` | Changed to `start_time` | Check and correct in live workflow |
| Sheet matching column `key` followed by a tab | Changed to exact `key` | Refresh schema and reselect key |
| Cross-execution Remove Duplicates node absent | Not added, to preserve actual node topology | Verify deployed graph; add before Telegram if missing |
| Error workflow linked by production ID | Removed | Reassign imported error workflow in settings |
| Model output parsing assumes a specific response shape | Preserved | Add explicit schema/response checks and error handling |
| Draft length only instructed in the model prompt | Preserved | Add deterministic validation if needed; platform weighted length differs from simple character counts |

## Import

1. Import both JSON templates into n8n. Keep inactive during configuration.
2. Select or create local credentials for X bearer auth, OpenAI (or supported gateway), Google Sheets and Telegram.
3. Configure the spreadsheet ID, Engagement tab, exact matching key and all 14 headers. Format tweet_id as text.
4. Replace Telegram chat placeholders in both workflows. Do not publish real IDs in Git.
5. Select the imported error workflow in research workflow settings.
6. Check timezone Africa/Lagos, intended daily 05:30 schedule, and node versions.
7. Test using synthetic inputs, then a controlled authorized API run. Confirm delivery, duplicate handling and reporting. Test the error handler using a separate non-production workflow.
8. Activate only after successful verification. Do not automatically publish unsolicited replies or quotes.

## Verification limits

The templates are JSON artifacts for reproduction, not a claim of a fresh successful n8n import or live execution. The reference JavaScript tests are separate from n8n integration testing. No live production settings were changed during the review.
