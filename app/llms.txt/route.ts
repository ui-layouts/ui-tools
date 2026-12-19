import { TOOL_SCHEMA_DETAILS, TOOL_SLUGS, siteConfig } from "@/lib/utils";

export const dynamic = "force-static";

export function GET() {
	const text = [
		"# UI Tools",
		"",
		"> Free browser tools for generating web design assets and code.",
		"",
		"## Design tools",
		"",
		...TOOL_SLUGS.map((slug) => {
			const { name, description } = TOOL_SCHEMA_DETAILS[slug];
			return `- [${name}](${new URL(slug, siteConfig.url)}): ${description}.`;
		}),
		"",
		"## Catalog",
		"",
		`- [UI Tools](${new URL("/", siteConfig.url)}): Browse all tools.`,
		`- [Sitemap](${new URL("/sitemap.xml", siteConfig.url)}): Canonical public pages.`,
		"",
	].join("\n");

	return new Response(text, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
