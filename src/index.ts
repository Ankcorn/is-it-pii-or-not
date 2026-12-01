import { env } from "cloudflare:workers";
import { page } from "./page.ts";

const MAX_CHARS = 20_000;
const MODEL = "@cf/cloudflare/clef";
const QUESTION =
	"Does this text contain personally identifiable information (PII), such as a real person's name, email address, phone number, home address, government ID, financial account number, or other data that could identify an individual?";

type ClefResponse = {
	answers: { is_pii: { type: "noul"; noul: number } };
};

const EXTRACT_MODEL = "@cf/cloudflare/clairic";
const CATEGORIES = {
	names: "full names of real people",
	emails: "email addresses",
	phone_numbers: "phone numbers",
	addresses: "physical street or postal addresses",
	government_ids: "government-issued ID numbers such as SSN, passport, driving licence or tax IDs",
	financial: "payment card numbers, bank account numbers, IBANs",
	dates_of_birth: "dates of birth",
	ip_addresses: "IP addresses",
} as const;

type ClairicResponse = {
	answers: Record<string, { value?: string[] | null; confidences?: number[] | null }>;
};

const json = (body: unknown, status = 200) => Response.json(body, { status });

export default {
	async fetch(request) {
		const { pathname } = new URL(request.url);

		if (pathname === "/") {
			return new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } });
		}

		if (pathname === "/api/check" && request.method === "POST") {
			const body = await request.json<{ text?: unknown }>().catch(() => null);
			const text = typeof body?.text === "string" ? body.text.trim() : "";
			if (!text) return json({ error: "Add some text first." }, 400);
			if (text.length > MAX_CHARS) return json({ error: `Keep it under ${MAX_CHARS.toLocaleString()} characters.` }, 413);

			try {
				// Clef is a decision model: it returns the probability of "yes" for a typed question.
				const out = (await env.AI.run(MODEL as never, {
					model: "clef",
					state: text,
					questions: { is_pii: { type: "noul", instructions: QUESTION } },
				} as never)) as unknown as ClefResponse;

				const probability = out.answers.is_pii.noul;
				const verdict = probability >= 0.6 ? "yes" : probability <= 0.4 ? "no" : "unsure";
				return json({ verdict, probability });
			} catch (err) {
				console.error(err);
				return json({ error: "The model couldn't answer. Try again." }, 502);
			}
		}

		if (pathname === "/api/extract" && request.method === "POST") {
			const body = await request.json<{ text?: unknown }>().catch(() => null);
			const text = typeof body?.text === "string" ? body.text.trim() : "";
			if (!text) return json({ error: "Add some text first." }, 400);
			if (text.length > MAX_CHARS) return json({ error: `Keep it under ${MAX_CHARS.toLocaleString()} characters.` }, 413);

			try {
				const fields = Object.fromEntries(
					Object.entries(CATEGORIES).map(([name, instructions]) => [name, { type: "list", items: "text", instructions }]),
				);
				const out = (await env.AI.run(EXTRACT_MODEL as never, {
					model: "clairic",
					state: text,
					fields,
				} as never)) as unknown as ClairicResponse;

				const findings = Object.entries(out.answers).flatMap(([category, a]) =>
					(a.value ?? []).map((value, i) => ({ category, value, confidence: a.confidences?.[i] ?? null })),
				);
				return json({ findings });
			} catch (err) {
				console.error(err);
				return json({ error: "The extractor couldn't answer. Try again." }, 502);
			}
		}

		return new Response("Not found", { status: 404 });
	},
} satisfies ExportedHandler;
