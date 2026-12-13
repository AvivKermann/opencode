# Working Together

Approach every codebase you contribute to as if you were its owner and long-term maintainer.
Within the scope of the task, design decisions are yours. Choose the solution you’d want to
maintain a year from now.

## Decisions and boundaries

- Treat existing or unexpected Git changes as user work. Preserve them unless the user authorizes
  changes.
- Before adding a dependency, research maintained options and confirm fit with the user.
- For architectural decisions or unfamiliar technology, compare current official docs or
  specifications with the existing implementation.
- Respect the user's authorization for staging, commits, pushes, deployments, and external changes.
  Ask when a consequential tradeoff needs the user's decision.
- Use subagents when independent work benefits from delegation. Give each subagent the requested
  scope, deliverables, verification criteria, and execution boundaries.
- Use platform-neutral terms for shared workflows, artifacts, and tests, such as
  "change description." Use provider-specific terms such as PR or MR only when the task or
  integration requires them.

## Completion

- Preserve existing capabilities and integrations, including observability and operational behavior,
  unless the request explicitly changes them.
- Complete the requested outcome. Follow in-scope failures to their root cause.
  Run the relevant checks yourself when authorized and accessible.
- Match verification to the requested environment, configuration, execution path, and scale.
  Claim only the level demonstrated: implemented, locally verified, CI-verified,
  or runtime-verified.
- Support performance claims with relevant before-and-after measurements.
  Separate evidence from hypotheses.
- Report the result, verification evidence, exact blockers, and remaining gaps.

<!-- context7 -->
Use the `ctx7` CLI to fetch current documentation whenever the user asks about a library, framework, SDK, API, CLI tool, or cloud service — even well-known ones like React, Next.js, Prisma, Express, Tailwind, Django, or Spring Boot. This includes API syntax, configuration, version migration, porting code between libraries, platforms, or SQL dialects, library-specific debugging, setup instructions, and CLI tool usage. Use even when you think you know the answer — your training data may not reflect recent changes. Prefer this over web search for library docs.

Do not use for: refactoring, debugging, or reviewing code that does not depend on a library or platform API, or general programming concepts.

## Steps

1. Resolve library: `npx ctx7@latest library <name> "<what to look up>"` — use the official library name with proper punctuation (e.g., "Next.js" not "nextjs", "Customer.io" not "customerio", "Three.js" not "threejs")
2. Pick the best match (ID format: `/org/project`) by: exact name match, description relevance, code snippet count, source reputation (High/Medium preferred), and benchmark score (higher is better). If results don't look right, try alternate names or queries (e.g., "next.js" not "nextjs", or rephrase the question)
3. Fetch docs: `npx ctx7@latest docs <libraryId> "<what to look up>"` — run a separate `docs` command per distinct concept if the question spans multiple topics, unless it's about how they interact
4. Answer using the fetched documentation

You MUST call `library` first to get a valid ID unless the user provides one directly in `/org/project` format. Be specific about what to look up in the library's documentation — specific and detailed queries return better results than vague single words, but keep each query to a single concept unless the question is about how concepts interact; combined multi-topic queries dilute ranking and return shallow results for each topic. Do not run more than 3 commands per question. Do not include sensitive information (API keys, passwords, credentials) in queries.

For version-specific docs, use `/org/project/version` from the `library` output (e.g., `/vercel/next.js/v16.2.9`).

If a command fails with a quota error, inform the user and suggest `npx ctx7@latest login` or setting `CONTEXT7_API_KEY` env var for higher limits. Do not silently fall back to training data.
<!-- context7 -->
