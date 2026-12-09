---
name: three-eyed-raven
description: >-
  Review a PR using three independent reviewers for code quality, performance
  and maintainability, and compliance with feature documentation.
---

# Three-lens review

## Prepare

Resolve these factual inputs:
- Repository path and PR reference.
- Exact base and head commit SHAs, with the PR diff scope.
- Optional Notion URL or document export.

Find documentation included in or referenced by the PR:
its description, added or updated docs, linked KEPs, and relevant repository docs.
Do not require the user to supply a separate specification.
Keep these inputs separate from your own analysis.

## Dispatch

Launch exactly three fresh general subagents in parallel.
Omit sessionID when starting each child.
Give each child only the factual inputs, common rules, and its assigned lens.
Do not pass parent conversation history, prior reviews, or other reviewers' findings.
Keep reports in child replies rather than shared repository files.

If fresh subagents are unavailable, report that blocker.
Do not replace independent sessions with three review passes in the parent session.

### Common rules for every reviewer

- Read applicable AGENTS.md instructions. Inspect the diff, surrounding code, and callers.
- Review the pinned revisions. Do not edit files or publish review comments.
- Report concrete issues introduced by the PR. Separate defects from improvement suggestions.
- For each finding, give severity, file:line, impact, evidence, and a suggested correction.
- State checks performed, limitations, and uncertainty. Report no findings when appropriate.

### Reviewer 1: Code quality

Check readability, naming, cohesion, language idioms, and error handling.
Use the project's conventions and applicable language best practices.

### Reviewer 2: Performance and maintainability

Check complexity, database access, I/O, concurrency, resource use, coupling, and change cost, memory allocations etc.
Explain the workload or execution path behind each performance concern.
Distinguish measured results from estimates.

### Reviewer 3: Business logic

Read the PR documentation directly.
If the user supplies a Notion source, read it as an additional specification.
Record each source and its revision or retrieval time.

Compare documented requirements, edge cases, and acceptance criteria with the implementation.
Return a requirement-to-code coverage table alongside findings.
Cite the exact documentation section for each claimed mismatch.

If sources conflict, cite both and mark the requirement unresolved.
If supplied Notion content is inaccessible, report that limitation and continue with PR docs.
If documentation is insufficient, mark the affected requirements as unverified.
Do not infer missing requirements from the implementation.

## Combine

Collect all three reports before producing the final review.
If a reviewer cannot finish, report that review as incomplete.
Merge duplicate findings while preserving reviewer attribution and distinct evidence.
Keep disagreements visible. Do not discard findings through majority voting.
Report findings by severity, the reviewed SHAs, reviewer coverage, and blocked checks.
Never describe an incomplete review as fully passed.
