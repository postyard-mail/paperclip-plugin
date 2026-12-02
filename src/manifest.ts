import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";

const SERVER_URL = "https://api.postyard.dev/mcp";
const DOCS_URL = "https://api.postyard.dev/llms.txt";

const manifest: PaperclipPluginManifestV1 = {
  id: "postyard.connector",
  apiVersion: 1,
  version: "0.1.0",
  displayName: "Postyard",
  description: "Adds a Postyard connector: agents read mail on your own domain and write drafts a person reviews.",
  author: "Postyard",
  categories: ["connector"],
  capabilities: ["connectors.provide"],
  entrypoints: { worker: "./dist/worker.js" },
  apps: [
    {
      schemaVersion: 1,
      slug: "postyard",
      name: "Postyard",
      description: "Read mailboxes on your own domain and write reply drafts that a person reviews in their mail app.",
      categories: ["communication"],
      tags: ["email", "mailbox", "drafts"],
      branding: { logoUrl: "https://postyard.dev/favicon.svg" },
      urlPatterns: ["https://api.postyard.dev/*", "https://app.postyard.dev/*"],
      docsUrl: DOCS_URL,
      redirectConstraints: "https-or-loopback-http",
      reviewedTools: {
        reviewedAt: "2026-11-30",
        sourceUrl: DOCS_URL,
        read: ["list_mailboxes", "list_conversations", "get_conversation", "get_message", "get_attachment"],
        write: ["create_draft", "create_reply_draft", "mark_handled"],
        destructive: ["update_draft", "delete_draft", "send_draft", "reply_to_message", "send_message"],
        unlisted: "destructive",
        quarantineNewEntries: true,
      },
      methods: [
        {
          key: "mcp-oauth",
          label: "Sign in with Postyard",
          transport: "mcp_remote",
          auth: "oauth",
          ownershipModes: ["dcr"],
          whenToUse: "Use browser sign-in. The connection starts as Read and draft, with no mailboxes.",
          defaults: { serverUrl: SERVER_URL, scopesHint: ["profile", "email", "user:org:read"] },
          guidanceMd:
            "Sign in to Postyard and allow access. Then open Agents & API > Connections in Postyard and choose the mailboxes this connection may use: until you do, it reaches none. It starts as Read and draft, so Postyard's server refuses to send for it. An admin can change both in Postyard.",
          warnings: [
            "A Postyard account. The connection reads mail in the mailboxes you choose.",
            "If you widen the connection so that it can send, set the send actions to Ask first before agents run unattended.",
          ],
          consoleLinks: { settings: "https://app.postyard.dev/developer/connections", docs: DOCS_URL },
          riskTier: "S3",
          capabilityProfile: {
            key: "read-draft",
            label: "Read and draft",
            description: "Read mail, write drafts and mark mail handled. Postyard's server refuses to send.",
          },
        },
        {
          key: "mcp-api-key",
          label: "Read and draft API key",
          transport: "mcp_remote",
          auth: "api_key",
          ownershipModes: ["customer"],
          whenToUse: "Use a key when no one can sign in through a browser, or to give one agent its own domains.",
          defaults: { serverUrl: SERVER_URL },
          credentialFields: [
            {
              key: "authorization",
              label: "Postyard API key",
              type: "password",
              required: true,
              secret: true,
              placeholder: "py_live_…",
              helperMd:
                "Create the key with the Read and draft preset and limit it to the domains this agent may use. The server refuses to send with it and hides every mailbox outside them. The API can also limit a key to single mailboxes.",
            },
          ],
          keyPlacement: { location: "header", name: "Authorization", prefix: "Bearer " },
          guidanceMd:
            "In Postyard, open Agents & API > API keys and create a key with the Read and draft preset, limited to the domains this agent may use. Scope and domains are fixed on the key and enforced by Postyard's server. The API can also limit a key to single mailboxes.",
          warnings: ["A key with the Read, draft and send preset can send mail. Use one only if you want that."],
          consoleLinks: { keys: "https://app.postyard.dev/developer/api-keys", docs: DOCS_URL },
          riskTier: "S3",
        },
      ],
    },
  ],
};

export default manifest;
