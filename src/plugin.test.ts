import assert from "node:assert/strict";
import { test } from "node:test";
import { pluginAppSlug, pluginManifestV1Schema, reviewedToolRisk } from "@paperclipai/shared";
import manifest from "./manifest.ts";

// The tools of the Postyard MCP server.
const SERVER_TOOLS = [
  "list_mailboxes", "list_conversations", "get_conversation", "get_message", "get_attachment", "create_draft",
  "update_draft", "delete_draft", "create_reply_draft", "send_draft", "reply_to_message", "send_message",
  "mark_handled",
];

test("Paperclip's own manifest schema accepts the built plugin", () => {
  const parsed = pluginManifestV1Schema.parse(manifest);
  assert.deepEqual(parsed.apps?.[0]?.methods.map((m) => m.key), ["mcp-oauth", "mcp-api-key"]);
  assert.match(pluginAppSlug(parsed.id, "postyard"), /^plugin-[0-9a-f]+-postyard$/);
});

test("every tool of the server is reviewed, and everything that sends or overwrites a draft is destructive", () => {
  const review = manifest.apps![0]!.reviewedTools!;
  const listed = [...review.read!, ...review.write!, ...review.destructive!].sort();
  assert.deepEqual(listed, [...SERVER_TOOLS].sort());
  for (const name of ["send_draft", "reply_to_message", "send_message", "update_draft", "delete_draft", "a_later_tool"]) {
    assert.equal(reviewedToolRisk(review, { name, annotations: { readOnlyHint: true } }), "destructive");
  }
  assert.equal(reviewedToolRisk(review, { name: "create_reply_draft" }), "write");
});
