# Project memory

## Product intent & audience

- Multi-page site built with Vite + React; includes multiple pages, data files, and configuration.
- User communicates in Japanese; UI and responses should be in Japanese.
- Site content is sourced from data files, suggesting content-driven rendering rather than hardcoded page copy.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond a standard multi-page structure; await concrete design details.

## Decisions, constraints & rationale

- A source ZIP containing the full project (pages, data files, settings) is kept in the project as a restore snapshot; user expects restoration from it when the site breaks or needs reverting.
- Restoration workflow: extract ZIP over the current project, then build to verify success before reporting completion.
- User relies on preview to confirm restored state visually.

## Open questions & assumptions

- Purpose/audience of the site and its branding are unknown.
- No deployment target, backend, or authentication requirements identified yet.
- Assumed the ZIP snapshot stays in sync with the desired state; unclear how often it should be updated.