import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";

// The connector is catalog data: Paperclip itself signs in, discovers the tools and calls Postyard's MCP server.
const plugin = definePlugin({
  async setup() {},
  async onHealth() {
    return { status: "ok", message: "The Postyard connector type is in the catalog" };
  },
  // No timers, sockets or background work, so the worker never keeps the instance awake.
  async onIdleDrain() {
    return "none";
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
