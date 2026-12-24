/*
# Harden FieldCore Phase 1 grants

1. Purpose
- Remove inherited anonymous access from every FieldCore application table.
- Replace broad authenticated table privileges with the smallest column-level write grants needed by the Phase 1 flows.

2. Security changes
- Anonymous users receive no access to FieldCore application tables.
- Tenant keys, ownership fields, attribution fields, and timestamps remain database-controlled.
- Authenticated users can only write user-owned content or fields allowed by the row policies.

3. Important notes
- Row-level security policies remain the authority for which rows a user can access.
- This migration does not delete data or change table structure.
*/

REVOKE ALL ON TABLE public.profiles, public.organizations, public.organization_members, public.projects, public.project_members, public.folders, public.media_assets, public.comments, public.comment_reactions, public.project_capabilities, public.sync_outbox FROM anon;

REVOKE ALL ON TABLE public.profiles FROM authenticated;
GRANT SELECT, DELETE ON public.profiles TO authenticated;
GRANT INSERT (id, display_name, avatar_url) ON public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_url) ON public.profiles TO authenticated;

REVOKE ALL ON TABLE public.organizations FROM authenticated;
GRANT SELECT, DELETE ON public.organizations TO authenticated;
GRANT INSERT (name, org_code) ON public.organizations TO authenticated;
GRANT UPDATE (name, org_code) ON public.organizations TO authenticated;

REVOKE ALL ON TABLE public.organization_members FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.organization_members TO authenticated;

REVOKE ALL ON TABLE public.projects FROM authenticated;
GRANT SELECT, DELETE ON public.projects TO authenticated;
GRANT INSERT (org_id, project_code, name, status, location, started_on) ON public.projects TO authenticated;
GRANT UPDATE (project_code, name, status, location, started_on) ON public.projects TO authenticated;

REVOKE ALL ON TABLE public.project_members FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_members TO authenticated;

REVOKE ALL ON TABLE public.folders FROM authenticated;
GRANT SELECT, DELETE ON public.folders TO authenticated;
GRANT INSERT (project_id, parent_id, name, kind) ON public.folders TO authenticated;
GRANT UPDATE (parent_id, name, kind) ON public.folders TO authenticated;

REVOKE ALL ON TABLE public.media_assets FROM authenticated;
GRANT SELECT, DELETE ON public.media_assets TO authenticated;
GRANT INSERT (project_id, folder_id, storage_path, file_name, mime_type, byte_size, sha256_hex, capture_at, upload_status, metadata) ON public.media_assets TO authenticated;
GRANT UPDATE (upload_status, uploaded_at, metadata) ON public.media_assets TO authenticated;

REVOKE ALL ON TABLE public.comments FROM authenticated;
GRANT SELECT, DELETE ON public.comments TO authenticated;
GRANT INSERT (project_id, media_asset_id, parent_id, body) ON public.comments TO authenticated;
GRANT UPDATE (body, edited_at) ON public.comments TO authenticated;

REVOKE ALL ON TABLE public.comment_reactions FROM authenticated;
GRANT SELECT, DELETE ON public.comment_reactions TO authenticated;
GRANT INSERT (comment_id, reaction) ON public.comment_reactions TO authenticated;
GRANT UPDATE (reaction) ON public.comment_reactions TO authenticated;

REVOKE ALL ON TABLE public.project_capabilities FROM authenticated;
GRANT SELECT, DELETE ON public.project_capabilities TO authenticated;
GRANT INSERT (project_id, capability, enabled) ON public.project_capabilities TO authenticated;
GRANT UPDATE (enabled) ON public.project_capabilities TO authenticated;

REVOKE ALL ON TABLE public.sync_outbox FROM authenticated;
GRANT SELECT, DELETE ON public.sync_outbox TO authenticated;
GRANT INSERT (project_id, command_type, idempotency_key, payload) ON public.sync_outbox TO authenticated;
GRANT UPDATE (status, attempts, last_error, updated_at) ON public.sync_outbox TO authenticated;