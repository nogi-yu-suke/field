/*
# Create FieldCore Phase 1 core data model

1. Purpose
- Create the multi-tenant foundation for FieldCore's companies, sites, members, files, conversations, capabilities, and offline sync commands.
- Keep company and project data isolated by authenticated membership.

2. New tables and important columns
- `profiles`: display name and avatar for authenticated users.
- `organizations`: construction companies and tenant owners.
- `organization_members`: user membership and role per company.
- `projects`: construction sites belonging to a company.
- `project_members`: optional project-level membership.
- `folders`: site folders for photos, drawings, and shared documents.
- `media_assets`: photo and drawing metadata, upload status, checksum, and attribution.
- `comments`: site communication and photo/drawing comments.
- `comment_reactions`: per-user reactions on comments.
- `project_capabilities`: feature switches for gradual rollout.
- `sync_outbox`: durable offline commands with idempotency keys and retry state.

3. Security changes
- Enable RLS on every application table.
- Grant authenticated users only the operations needed by the policies.
- Use membership checks instead of client-supplied organization ownership.
- Restrict sensitive ownership and tenant columns from ordinary client updates.
- Create a private `fieldcore-media` storage bucket with project-scoped object policies.

4. Important notes
- Authentication uses Supabase Auth; no passwords or users are seeded.
- New users receive a profile through an Auth trigger.
- The first organization member can be created by the organization creator; later membership changes require an owner or admin.
- Files are stored under `<project_id>/<user_id>/<asset_id>/...` and should be accessed with signed URLs.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'FieldCore user',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  org_code text NOT NULL UNIQUE,
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  project_code text NOT NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('planning', 'active', 'paused', 'completed', 'archived')),
  location text,
  started_on date,
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, project_code)
);

CREATE TABLE IF NOT EXISTS public.project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('manager', 'member', 'viewer')),
  added_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.folders(id) ON DELETE CASCADE,
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('photo', 'drawing', 'document')),
  created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, parent_id, name)
);

CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  folder_id uuid REFERENCES public.folders(id) ON DELETE SET NULL,
  storage_path text NOT NULL UNIQUE,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size > 0 AND byte_size <= 52428800),
  sha256_hex text,
  capture_at timestamptz,
  captured_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  upload_status text NOT NULL DEFAULT 'pending' CHECK (upload_status IN ('pending', 'sending', 'complete', 'retry')),
  uploaded_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (mime_type IN ('image/jpeg', 'image/png', 'application/pdf'))
);

CREATE TABLE IF NOT EXISTS public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  parent_id uuid REFERENCES public.comments(id) ON DELETE CASCADE,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  edited_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.comment_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id uuid NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  reaction text NOT NULL CHECK (reaction IN ('ack', 'thanks', 'important')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (comment_id, user_id, reaction)
);

CREATE TABLE IF NOT EXISTS public.project_capabilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  capability text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, capability)
);

CREATE TABLE IF NOT EXISTS public.sync_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  command_type text NOT NULL,
  idempotency_key text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'completed', 'failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS organization_members_user_idx ON public.organization_members(user_id, org_id);
CREATE INDEX IF NOT EXISTS projects_org_idx ON public.projects(org_id, status);
CREATE INDEX IF NOT EXISTS project_members_user_idx ON public.project_members(user_id, project_id);
CREATE INDEX IF NOT EXISTS folders_project_idx ON public.folders(project_id, parent_id);
CREATE INDEX IF NOT EXISTS media_assets_project_idx ON public.media_assets(project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS comments_project_idx ON public.comments(project_id, created_at DESC);
CREATE INDEX IF NOT EXISTS sync_outbox_pending_idx ON public.sync_outbox(user_id, status, created_at);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'display_name', ''), NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''), 'FieldCore user')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.is_org_member(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members
    WHERE org_id = p_org_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_manager(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members
    WHERE org_id = p_org_id AND user_id = auth.uid() AND role IN ('owner', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_project_member(p_project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.projects p
    JOIN public.organization_members om ON om.org_id = p.org_id
    LEFT JOIN public.project_members pm ON pm.project_id = p.id AND pm.user_id = auth.uid()
    WHERE p.id = p_project_id
      AND om.user_id = auth.uid()
      AND (pm.user_id IS NOT NULL OR om.role IN ('owner', 'admin'))
  );
$$;

CREATE OR REPLACE FUNCTION public.is_project_manager(p_project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.projects p
    JOIN public.organization_members om ON om.org_id = p.org_id
    LEFT JOIN public.project_members pm ON pm.project_id = p.id AND pm.user_id = auth.uid()
    WHERE p.id = p_project_id
      AND om.user_id = auth.uid()
      AND (om.role IN ('owner', 'admin') OR pm.role = 'manager')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_org_member(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_org_manager(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_project_member(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_project_manager(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_org_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_org_manager(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_project_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_project_manager(uuid) TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_outbox ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_url) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.organizations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.organization_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.folders TO authenticated;
GRANT SELECT, DELETE ON public.media_assets TO authenticated;
GRANT INSERT (project_id, folder_id, storage_path, file_name, mime_type, byte_size, sha256_hex, capture_at, upload_status, metadata) ON public.media_assets TO authenticated;
GRANT UPDATE (upload_status, uploaded_at, metadata) ON public.media_assets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.comments TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.comment_reactions TO authenticated;
GRANT UPDATE (reaction) ON public.comment_reactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_capabilities TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sync_outbox TO authenticated;

DROP POLICY IF EXISTS profiles_select ON public.profiles;
CREATE POLICY profiles_select ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR EXISTS (
  SELECT 1 FROM public.organization_members target_member
  WHERE target_member.user_id = profiles.id AND public.is_org_member(target_member.org_id)
));
DROP POLICY IF EXISTS profiles_insert ON public.profiles;
CREATE POLICY profiles_insert ON public.profiles FOR INSERT TO authenticated
WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS profiles_update ON public.profiles;
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated
USING (id = auth.uid()) WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS profiles_delete ON public.profiles;
CREATE POLICY profiles_delete ON public.profiles FOR DELETE TO authenticated
USING (id = auth.uid());

DROP POLICY IF EXISTS organizations_select ON public.organizations;
CREATE POLICY organizations_select ON public.organizations FOR SELECT TO authenticated
USING (public.is_org_member(id));
DROP POLICY IF EXISTS organizations_insert ON public.organizations;
CREATE POLICY organizations_insert ON public.organizations FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid());
DROP POLICY IF EXISTS organizations_update ON public.organizations;
CREATE POLICY organizations_update ON public.organizations FOR UPDATE TO authenticated
USING (public.is_org_manager(id)) WITH CHECK (public.is_org_manager(id));
DROP POLICY IF EXISTS organizations_delete ON public.organizations;
CREATE POLICY organizations_delete ON public.organizations FOR DELETE TO authenticated
USING (created_by = auth.uid());

DROP POLICY IF EXISTS organization_members_select ON public.organization_members;
CREATE POLICY organization_members_select ON public.organization_members FOR SELECT TO authenticated
USING (public.is_org_member(org_id));
DROP POLICY IF EXISTS organization_members_insert ON public.organization_members;
CREATE POLICY organization_members_insert ON public.organization_members FOR INSERT TO authenticated
WITH CHECK (
  (public.is_org_manager(org_id))
  OR (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = org_id AND o.created_by = auth.uid()))
);
DROP POLICY IF EXISTS organization_members_update ON public.organization_members;
CREATE POLICY organization_members_update ON public.organization_members FOR UPDATE TO authenticated
USING (public.is_org_manager(org_id)) WITH CHECK (public.is_org_manager(org_id));
DROP POLICY IF EXISTS organization_members_delete ON public.organization_members;
CREATE POLICY organization_members_delete ON public.organization_members FOR DELETE TO authenticated
USING (public.is_org_manager(org_id) OR user_id = auth.uid());

DROP POLICY IF EXISTS projects_select ON public.projects;
CREATE POLICY projects_select ON public.projects FOR SELECT TO authenticated
USING (public.is_org_member(org_id));
DROP POLICY IF EXISTS projects_insert ON public.projects;
CREATE POLICY projects_insert ON public.projects FOR INSERT TO authenticated
WITH CHECK (public.is_org_manager(org_id) AND created_by = auth.uid());
DROP POLICY IF EXISTS projects_update ON public.projects;
CREATE POLICY projects_update ON public.projects FOR UPDATE TO authenticated
USING (public.is_org_manager(org_id)) WITH CHECK (public.is_org_manager(org_id));
DROP POLICY IF EXISTS projects_delete ON public.projects;
CREATE POLICY projects_delete ON public.projects FOR DELETE TO authenticated
USING (public.is_org_manager(org_id));

DROP POLICY IF EXISTS project_members_select ON public.project_members;
CREATE POLICY project_members_select ON public.project_members FOR SELECT TO authenticated
USING (public.is_project_member(project_id));
DROP POLICY IF EXISTS project_members_insert ON public.project_members;
CREATE POLICY project_members_insert ON public.project_members FOR INSERT TO authenticated
WITH CHECK (
  (public.is_project_manager(project_id))
  OR (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.created_by = auth.uid()))
);
DROP POLICY IF EXISTS project_members_update ON public.project_members;
CREATE POLICY project_members_update ON public.project_members FOR UPDATE TO authenticated
USING (public.is_project_manager(project_id)) WITH CHECK (public.is_project_manager(project_id));
DROP POLICY IF EXISTS project_members_delete ON public.project_members;
CREATE POLICY project_members_delete ON public.project_members FOR DELETE TO authenticated
USING (public.is_project_manager(project_id) OR user_id = auth.uid());

DROP POLICY IF EXISTS folders_select ON public.folders;
CREATE POLICY folders_select ON public.folders FOR SELECT TO authenticated
USING (public.is_project_member(project_id));
DROP POLICY IF EXISTS folders_insert ON public.folders;
CREATE POLICY folders_insert ON public.folders FOR INSERT TO authenticated
WITH CHECK (public.is_project_member(project_id) AND created_by = auth.uid());
DROP POLICY IF EXISTS folders_update ON public.folders;
CREATE POLICY folders_update ON public.folders FOR UPDATE TO authenticated
USING (public.is_project_manager(project_id)) WITH CHECK (public.is_project_manager(project_id));
DROP POLICY IF EXISTS folders_delete ON public.folders;
CREATE POLICY folders_delete ON public.folders FOR DELETE TO authenticated
USING (public.is_project_manager(project_id));

DROP POLICY IF EXISTS media_assets_select ON public.media_assets;
CREATE POLICY media_assets_select ON public.media_assets FOR SELECT TO authenticated
USING (public.is_project_member(project_id));
DROP POLICY IF EXISTS media_assets_insert ON public.media_assets;
CREATE POLICY media_assets_insert ON public.media_assets FOR INSERT TO authenticated
WITH CHECK (public.is_project_member(project_id) AND captured_by = auth.uid());
DROP POLICY IF EXISTS media_assets_update ON public.media_assets;
CREATE POLICY media_assets_update ON public.media_assets FOR UPDATE TO authenticated
USING (captured_by = auth.uid() OR public.is_project_manager(project_id))
WITH CHECK (captured_by = auth.uid() OR public.is_project_manager(project_id));
DROP POLICY IF EXISTS media_assets_delete ON public.media_assets;
CREATE POLICY media_assets_delete ON public.media_assets FOR DELETE TO authenticated
USING (captured_by = auth.uid() OR public.is_project_manager(project_id));

DROP POLICY IF EXISTS comments_select ON public.comments;
CREATE POLICY comments_select ON public.comments FOR SELECT TO authenticated
USING (public.is_project_member(project_id));
DROP POLICY IF EXISTS comments_insert ON public.comments;
CREATE POLICY comments_insert ON public.comments FOR INSERT TO authenticated
WITH CHECK (
  public.is_project_member(project_id)
  AND author_id = auth.uid()
  AND (media_asset_id IS NULL OR EXISTS (SELECT 1 FROM public.media_assets m WHERE m.id = media_asset_id AND m.project_id = comments.project_id))
);
DROP POLICY IF EXISTS comments_update ON public.comments;
CREATE POLICY comments_update ON public.comments FOR UPDATE TO authenticated
USING (author_id = auth.uid() OR public.is_project_manager(project_id))
WITH CHECK (author_id = auth.uid() OR public.is_project_manager(project_id));
DROP POLICY IF EXISTS comments_delete ON public.comments;
CREATE POLICY comments_delete ON public.comments FOR DELETE TO authenticated
USING (author_id = auth.uid() OR public.is_project_manager(project_id));

DROP POLICY IF EXISTS comment_reactions_select ON public.comment_reactions;
CREATE POLICY comment_reactions_select ON public.comment_reactions FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.comments c WHERE c.id = comment_id AND public.is_project_member(c.project_id)));
DROP POLICY IF EXISTS comment_reactions_insert ON public.comment_reactions;
CREATE POLICY comment_reactions_insert ON public.comment_reactions FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.comments c WHERE c.id = comment_id AND public.is_project_member(c.project_id)));
DROP POLICY IF EXISTS comment_reactions_update ON public.comment_reactions;
CREATE POLICY comment_reactions_update ON public.comment_reactions FOR UPDATE TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS comment_reactions_delete ON public.comment_reactions;
CREATE POLICY comment_reactions_delete ON public.comment_reactions FOR DELETE TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS project_capabilities_select ON public.project_capabilities;
CREATE POLICY project_capabilities_select ON public.project_capabilities FOR SELECT TO authenticated
USING (public.is_project_member(project_id));
DROP POLICY IF EXISTS project_capabilities_insert ON public.project_capabilities;
CREATE POLICY project_capabilities_insert ON public.project_capabilities FOR INSERT TO authenticated
WITH CHECK (public.is_project_manager(project_id));
DROP POLICY IF EXISTS project_capabilities_update ON public.project_capabilities;
CREATE POLICY project_capabilities_update ON public.project_capabilities FOR UPDATE TO authenticated
USING (public.is_project_manager(project_id)) WITH CHECK (public.is_project_manager(project_id));
DROP POLICY IF EXISTS project_capabilities_delete ON public.project_capabilities;
CREATE POLICY project_capabilities_delete ON public.project_capabilities FOR DELETE TO authenticated
USING (public.is_project_manager(project_id));

DROP POLICY IF EXISTS sync_outbox_select ON public.sync_outbox;
CREATE POLICY sync_outbox_select ON public.sync_outbox FOR SELECT TO authenticated
USING (user_id = auth.uid());
DROP POLICY IF EXISTS sync_outbox_insert ON public.sync_outbox;
CREATE POLICY sync_outbox_insert ON public.sync_outbox FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid() AND (project_id IS NULL OR public.is_project_member(project_id)));
DROP POLICY IF EXISTS sync_outbox_update ON public.sync_outbox;
CREATE POLICY sync_outbox_update ON public.sync_outbox FOR UPDATE TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS sync_outbox_delete ON public.sync_outbox;
CREATE POLICY sync_outbox_delete ON public.sync_outbox FOR DELETE TO authenticated
USING (user_id = auth.uid());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('fieldcore-media', 'fieldcore-media', false, 52428800, ARRAY['image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 52428800, allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'application/pdf'];

DROP POLICY IF EXISTS fieldcore_media_select ON storage.objects;
CREATE POLICY fieldcore_media_select ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'fieldcore-media'
  AND EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id::text = (storage.foldername(name))[1]
      AND public.is_project_member(p.id)
  )
);
DROP POLICY IF EXISTS fieldcore_media_insert ON storage.objects;
CREATE POLICY fieldcore_media_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'fieldcore-media'
  AND (storage.foldername(name))[2] = auth.uid()::text
  AND EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id::text = (storage.foldername(name))[1]
      AND public.is_project_member(p.id)
  )
);
DROP POLICY IF EXISTS fieldcore_media_update ON storage.objects;
CREATE POLICY fieldcore_media_update ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'fieldcore-media'
  AND ((storage.foldername(name))[2] = auth.uid()::text OR EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id::text = (storage.foldername(name))[1]
      AND public.is_project_manager(p.id)
  ))
)
WITH CHECK (bucket_id = 'fieldcore-media');
DROP POLICY IF EXISTS fieldcore_media_delete ON storage.objects;
CREATE POLICY fieldcore_media_delete ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'fieldcore-media'
  AND ((storage.foldername(name))[2] = auth.uid()::text OR EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id::text = (storage.foldername(name))[1]
      AND public.is_project_manager(p.id)
  ))
);