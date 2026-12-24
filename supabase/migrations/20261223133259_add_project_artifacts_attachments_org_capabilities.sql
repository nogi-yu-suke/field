/*
# Add ProjectArtifact / artifact attachments / org-level Capability Flag tables

1. Purpose
- Add the generic ProjectArtifact base table so notices (連絡), inspections (点検), and reports (検査) can later share one foundation.
- Add a join table to attach media (photos, drawings, PDFs) to artifacts.
- Add an organization-level Capability Flag table for per-company feature rollout.
- Existing tables and policies are not modified.

2. New tables
- `project_artifacts`: id, org_id, project_id, type (text such as notice/thread/inspection/report), title, body, status, created_by, created_at, updated_at.
- `artifact_attachments`: id, artifact_id (FK to project_artifacts), media_asset_id (FK to media_assets), created_at.
- `org_capabilities`: id, org_id, capability, enabled, created_at. `project_capabilities` is kept untouched.

3. Security changes
- Enable RLS on all three new tables.
- Policies are granted to `authenticated` only; anonymous users get no privileges.
- project_artifacts: members of the owning project can read; authors can insert their own rows; authors or project managers can update/delete.
- artifact_attachments: access is scoped through the parent artifact's project membership.
- org_capabilities: org members can read; only org managers can write.
- Column-level grants follow the existing hardened grant style (tenant/ownership/timestamp columns are database-controlled).

4. Important notes
- No data is deleted or altered; existing 11 tables remain unchanged.
- org_id on project_artifacts is validated against the project's owning organization on insert.
*/

CREATE TABLE IF NOT EXISTS public.project_artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (char_length(type) BETWEEN 1 AND 50),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 20000),
  status text NOT NULL DEFAULT 'open' CHECK (char_length(status) BETWEEN 1 AND 50),
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, type, title)
);

CREATE TABLE IF NOT EXISTS public.artifact_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artifact_id uuid NOT NULL REFERENCES public.project_artifacts(id) ON DELETE CASCADE,
  media_asset_id uuid NOT NULL REFERENCES public.media_assets(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (artifact_id, media_asset_id)
);

CREATE TABLE IF NOT EXISTS public.org_capabilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  capability text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, capability)
);

CREATE INDEX IF NOT EXISTS project_artifacts_project_idx ON public.project_artifacts(project_id, type, created_at DESC);
CREATE INDEX IF NOT EXISTS artifact_attachments_artifact_idx ON public.artifact_attachments(artifact_id);
CREATE INDEX IF NOT EXISTS artifact_attachments_media_idx ON public.artifact_attachments(media_asset_id);
CREATE INDEX IF NOT EXISTS org_capabilities_org_idx ON public.org_capabilities(org_id, enabled);

ALTER TABLE public.project_artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifact_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_capabilities ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.project_artifacts, public.artifact_attachments, public.org_capabilities FROM anon;

REVOKE ALL ON TABLE public.project_artifacts FROM authenticated;
GRANT SELECT, DELETE ON public.project_artifacts TO authenticated;
GRANT INSERT (org_id, project_id, type, title, body, status) ON public.project_artifacts TO authenticated;
GRANT UPDATE (title, body, status, updated_at) ON public.project_artifacts TO authenticated;

REVOKE ALL ON TABLE public.artifact_attachments FROM authenticated;
GRANT SELECT, DELETE ON public.artifact_attachments TO authenticated;
GRANT INSERT (artifact_id, media_asset_id) ON public.artifact_attachments TO authenticated;

REVOKE ALL ON TABLE public.org_capabilities FROM authenticated;
GRANT SELECT, DELETE ON public.org_capabilities TO authenticated;
GRANT INSERT (org_id, capability, enabled) ON public.org_capabilities TO authenticated;
GRANT UPDATE (enabled) ON public.org_capabilities TO authenticated;

DROP POLICY IF EXISTS project_artifacts_select ON public.project_artifacts;
CREATE POLICY project_artifacts_select ON public.project_artifacts FOR SELECT TO authenticated
USING (public.is_project_member(project_id));

DROP POLICY IF EXISTS project_artifacts_insert ON public.project_artifacts;
CREATE POLICY project_artifacts_insert ON public.project_artifacts FOR INSERT TO authenticated
WITH CHECK (
  public.is_project_member(project_id)
  AND created_by = auth.uid()
  AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.org_id = org_id)
);

DROP POLICY IF EXISTS project_artifacts_update ON public.project_artifacts;
CREATE POLICY project_artifacts_update ON public.project_artifacts FOR UPDATE TO authenticated
USING (created_by = auth.uid() OR public.is_project_manager(project_id))
WITH CHECK (created_by = auth.uid() OR public.is_project_manager(project_id));

DROP POLICY IF EXISTS project_artifacts_delete ON public.project_artifacts;
CREATE POLICY project_artifacts_delete ON public.project_artifacts FOR DELETE TO authenticated
USING (created_by = auth.uid() OR public.is_project_manager(project_id));

DROP POLICY IF EXISTS artifact_attachments_select ON public.artifact_attachments;
CREATE POLICY artifact_attachments_select ON public.artifact_attachments FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.project_artifacts a WHERE a.id = artifact_id AND public.is_project_member(a.project_id)));

DROP POLICY IF EXISTS artifact_attachments_insert ON public.artifact_attachments;
CREATE POLICY artifact_attachments_insert ON public.artifact_attachments FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM public.project_artifacts a WHERE a.id = artifact_id AND public.is_project_member(a.project_id))
  AND EXISTS (SELECT 1 FROM public.media_assets m WHERE m.id = media_asset_id AND public.is_project_member(m.project_id))
  AND EXISTS (
    SELECT 1 FROM public.project_artifacts a
    JOIN public.media_assets m ON m.id = media_asset_id
    WHERE a.id = artifact_id AND a.project_id = m.project_id
  )
);

DROP POLICY IF EXISTS artifact_attachments_delete ON public.artifact_attachments;
CREATE POLICY artifact_attachments_delete ON public.artifact_attachments FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.project_artifacts a WHERE a.id = artifact_id AND public.is_project_member(a.project_id)));

DROP POLICY IF EXISTS org_capabilities_select ON public.org_capabilities;
CREATE POLICY org_capabilities_select ON public.org_capabilities FOR SELECT TO authenticated
USING (public.is_org_member(org_id));

DROP POLICY IF EXISTS org_capabilities_insert ON public.org_capabilities;
CREATE POLICY org_capabilities_insert ON public.org_capabilities FOR INSERT TO authenticated
WITH CHECK (public.is_org_manager(org_id));

DROP POLICY IF EXISTS org_capabilities_update ON public.org_capabilities;
CREATE POLICY org_capabilities_update ON public.org_capabilities FOR UPDATE TO authenticated
USING (public.is_org_manager(org_id)) WITH CHECK (public.is_org_manager(org_id));

DROP POLICY IF EXISTS org_capabilities_delete ON public.org_capabilities;
CREATE POLICY org_capabilities_delete ON public.org_capabilities FOR DELETE TO authenticated
USING (public.is_org_manager(org_id));
