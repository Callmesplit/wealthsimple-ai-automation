# Security and safe publication

- Keep API keys, OAuth tokens, bot tokens, private chat IDs, production spreadsheet IDs, email addresses and credential identifiers out of the public repository.
- Rotate any credentials previously exposed. Removing a secret from the latest commit does not remove it from Git history.
- Before publishing any n8n export, inspect nodes, parameters, headers, pinned data, webhook URLs, credential references, metadata, and embedded expressions. Remove production identifiers and real research records. Use placeholders and example data instead.
- Keep the operational spreadsheet private. This repository contains no live creator data or production configuration.
- Enforce human review before posting replies or quotes; respect platform automation, API usage and data retention policies.
- Treat external content as untrusted. Validate output against source records; missing metrics remain null. Limit API usage, monitor billing, and avoid blind retries.
- Validate links and review original post context before publishing. The reference character count is not a complete platform-specific weighted-length check.
