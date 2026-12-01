import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "is-it-pii-or-not",
		compatibilityDate: "2026-10-06",
		entrypoint,
		env: {
			AI: bindings.ai({ dev: { remote: true } }),
		},
	},
});
