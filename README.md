# Postyard connector for Paperclip

> **Status:** 0.1.0, not on npm yet, and tested with Paperclip's published schema and SDK, not inside a running Paperclip. Install it from a clone of this repository, as below.

Adds a **Postyard** connector type to Paperclip's Connectors page. Agents read mailboxes on your own domain and write reply drafts. A person reviews and sends them from their normal mail app.

**Draft-only access and mailbox scope are enforced by the server.** A connection starts as Read and draft, and an API key has its preset and its domains (or, with the API, its mailboxes) fixed on it. Postyard's server refuses to send for that credential and answers "not found" for every mailbox outside that limit, whatever the agent is told or decides.

## Set up

1. Install. It adds the connector type and grants no tools:

   ```bash
   git clone https://github.com/postyard-mail/paperclip-plugin
   (cd paperclip-plugin && npm ci --ignore-scripts && npm run build)
   paperclipai plugin install --local ./paperclip-plugin
   ```

   Once it is on npm: `paperclipai plugin install @postyard-mail/paperclip-plugin`.
2. Open **Connectors**, choose **Postyard** and pick one:
   - **Sign in with Postyard.** Afterwards, in Postyard under [Agents & API > Connections](https://app.postyard.dev/developer/connections), choose the mailboxes it may use. Until then it reaches none. A new account that has no mailbox yet sees a demo mailbox with sample mail instead. Nothing is sent or received there.
   - **Read and draft API key.** Create it under [Agents & API > API keys](https://app.postyard.dev/developer/api-keys) with the **Read and draft** preset, limited to the domains this agent may use. The API can also limit a key to single mailboxes.
3. Install the connection for an agent. Paperclip's own rules, approvals and audit apply to each call.

To give each agent its own mailbox, make one key per agent and one connection per key.

## Tools and risk

The plugin lists Postyard's 13 MCP tools with a reviewed risk, so Paperclip's policies can tell them apart:

| Risk | Tools |
|---|---|
| Read | `list_mailboxes`, `list_conversations`, `get_conversation`, `get_message`, `get_attachment` |
| Write | `create_draft`, `create_reply_draft`, `mark_handled` |
| Destructive | `update_draft`, `delete_draft`, `send_draft`, `reply_to_message`, `send_message` |

Paperclip shows the send tools because the server lists them for every connection. With a Read and draft credential each of them answers `missing_scope`. `update_draft` counts as destructive because it replaces a draft's content, also after a person edited it. You can also turn them off on the connection's Actions page. A tool the server adds later is destructive and waits for your review.

## What it does

The plugin is a manifest with two sign-in methods. Its worker does nothing: no timers, network requests, storage or background work. Paperclip signs in, stores the credential and calls `https://api.postyard.dev/mcp`.

This connector gives agents tools. It does not turn incoming mail into tasks.

## Requires

A Paperclip with plugin connectors (paperclipai/paperclip#22004). The npm packages `2026.1120.0-beta.0` and later have them. `2026.1117.0` does not.

## Develop

```bash
npm ci --ignore-scripts
npm run typecheck
npm test
npm run build
```

Report a security problem as [SECURITY.md](SECURITY.md) says.

## License

[MIT](LICENSE)
