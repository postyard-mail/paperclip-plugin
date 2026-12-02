import esbuild from "esbuild";
import { createPluginBundlerPresets } from "@paperclipai/plugin-sdk/bundlers";

const { worker, manifest } = createPluginBundlerPresets({ sourcemap: false, minify: true }).esbuild;
await Promise.all([esbuild.build(worker), esbuild.build(manifest)]);
