import useSWR from 'swr';
import { getSupabase } from '@/lib/supabase';

export type Organization = {
  id: string;
  name: string;
  org_code: string;
};

export type ProjectStatus = 'planning' | 'active' | 'paused' | 'completed' | 'archived';

export type ProjectRow = {
  id: string;
  name: string;
  project_code: string;
  status: ProjectStatus;
  location: string | null;
  started_on: string | null;
};

const swrOptions = { revalidateOnFocus: false } as const;

export function useOrganizations(userId: string) {
  return useSWR<Organization[]>(
    ['organizations', userId],
    async () => {
      const { data, error } = await getSupabase()
        .from('organizations')
        .select('id, name, org_code')
        .order('name');
      if (error) throw error;
      return data ?? [];
    },
    swrOptions,
  );
}

export function useProjects(userId: string, orgId: string | null) {
  return useSWR<ProjectRow[]>(
    orgId ? ['projects', userId, orgId] : null,
    async () => {
      const { data, error } = await getSupabase()
        .from('projects')
        .select('id, name, project_code, status, location, started_on')
        .eq('org_id', orgId as string)
        .order('started_on', { ascending: false, nullsFirst: false })
        .order('name');
      if (error) throw error;
      return (data ?? []) as ProjectRow[];
    },
    swrOptions,
  );
}
