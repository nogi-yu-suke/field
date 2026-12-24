# Project memory

## Product intent & audience

- **FieldCore** — a construction/field-site management web app for Japanese construction companies, optimized from a client design document into the current environment.
- Phase 1 scope: photos, drawings (図面), and site communications. Later phases: electronic blackboard (電子小黒板), JCOMSIA tamper detection, entry/exit QR, inspection workflows, and report output.
- Primary users: office admins (PC, list-oriented views) and field workers (mobile-first, easy operation on site).
- Data is scoped per company and per site (現場) so information never crosses tenants.

## Brand personality & voice

- Calm, trustworthy, field-appropriate tone; production-quality, not a mockup.
- Japanese UI text; statuses and actions phrased plainly for on-site workers (e.g., 送信待ち, 送信中, 完了, 再試行).

## Visual design & UX direction

- Consistent logo (Lucide icon-based), muted/grounded palette, readable font sizes.
- Header shows current company / site / user context; "本日の現場状況" summary area; photos, drawings, communications, and pending uploads as clearly separated primary functions.
- Photo viewer surfaces capture date/time, photographer, and site name per image.
- Drawing viewer: zoom and page navigation for large documents.
- Communication feed: chronological site-level posts (announcements, work reports, photo comments), replies, read receipts, simple reactions; alert-style notification highlights.
- Phase 2+ features shown as explicit "not yet available" placeholders; layout designed so they can be added without rebuilding Phase 1 screens.
- Responsive: information-dense lists for PC, touch-friendly flows for mobile.

## Decisions, constraints & rationale

- Photo/folder organization: 現場写真 / 図面 / 共有資料 folder structure; assets/comments/drawings structured for later migration to secure cloud storage.
- Audit-style attribution (who did what, when) shown for photos, comments, drawings.
- **Backend**: Supabase (Postgres) with an existing schema of 11 tables, RLS enabled throughout, helper functions `is_org_member` / `is_project_member` / `is_project_manager`, and a hardened grant style (tenant keys, owner, and timestamp columns are not client-writable). Anonymous access is denied everywhere; only authenticated members of the owning org / participating site can read and write.
- **Added via new migration (existing 11 tables untouched, UI unchanged)**:
  - `project_artifacts` — generic table (id, org_id, project_id, type, title, body, status, created_by, created_at, updated_at) intended as the shared foundation for communications (連絡), inspections (点検), and inspection checks (検査) in later phases. Site members can view/post; edit/delete restricted to the author or site manager; org_id must match the project's org on insert.
  - `artifact_attachments` — join table (artifact_id → project_artifacts, media_asset_id → media_assets); operations allowed only when both parent artifact and media fall within the same site-member scope.
  - `org_capabilities` — org-level capability flags (capability, enabled); members read-only, writes restricted to org owners/admins. Existing `project_capabilities` intentionally kept alongside (org + project levels both exist).
- **Auth**: login via email; designed to extend later with SMS/passkey additional authentication and role-based access (viewer vs. manager). Credentials belong in secure storage only — never store secrets, tokens, or demo credentials in code or memory.
- Reference global build/style instructions in `.bolt/prompt` (JSX + Tailwind, lucide-react, `@/` alias) without restating them.

## Open questions & assumptions

- Photo uploads must tolerate unstable connectivity: queued/pending uploads survive failures and support retry (queue states: pending, sending, complete, retry) — persistence layer still needs to back this.
- Awaiting user confirmation on: Phase 1 persona priority (admin vs. field worker) and whether to include sample company/site/photo/drawing data for review.
- Assumption: future features (点検・検査 workflows, reports) will build on `project_artifacts` + `artifact_attachments`; capability gating will use `org_capabilities` alongside `project_capabilities`.