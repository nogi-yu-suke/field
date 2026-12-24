/*
# Fix ambiguous org_id reference in project_artifacts insert policy

1. Purpose
- The insert policy's org validation subquery resolved the unqualified `org_id` to the inner `projects p` alias, making the check always true.
- Recreate the policy with a fully qualified reference to the new row's org_id.

2. Modified objects
- Policy `project_artifacts_insert` on `project_artifacts` only. No table, column, grant, or data changes.
*/

DROP POLICY IF EXISTS project_artifacts_insert ON public.project_artifacts;
CREATE POLICY project_artifacts_insert ON public.project_artifacts FOR INSERT TO authenticated
WITH CHECK (
  public.is_project_member(project_id)
  AND created_by = auth.uid()
  AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.org_id = project_artifacts.org_id)
);
