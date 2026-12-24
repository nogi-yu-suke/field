import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import AuthScreen from '@/components/AuthScreen';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { initialMessages, initialPhotos } from '@/data';
import DrawingsView from '@/views/DrawingsView';
import FeedView from '@/views/FeedView';
import FutureView from '@/views/FutureView';
import OverviewView from '@/views/OverviewView';
import PhotosView from '@/views/PhotosView';
import SyncView from '@/views/SyncView';
import { supabase } from '@/lib/supabase';
import type { Message, Photo, Project, View, Workspace } from '@/types';

type WorkspaceRow = {
  id: string;
  name: string;
  org_code: string;
};

type ProjectRow = {
  id: string;
  org_id: string;
  project_code: string;
  name: string;
  status: Project['status'];
  location: string | null;
  started_on: string | null;
};

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState('');
  const [projectsRetryKey, setProjectsRetryKey] = useState(0);
  const [activeView, setActiveView] = useState<View>('overview');
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [messageDraft, setMessageDraft] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [toast, setToast] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;

    if (!supabase) {
      setAuthError('Supabaseの接続設定を読み込めませんでした。');
      setAuthLoading(false);
      return () => {
        mounted = false;
      };
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) setAuthError('ログイン状態を確認できませんでした。もう一度お試しください。');
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session || !supabase) {
      setWorkspaces([]);
      setSelectedWorkspaceId(null);
      return;
    }

    let active = true;
    setWorkspaceLoading(true);
    setWorkspaceError('');

    supabase
      .from('organizations')
      .select('id, name, org_code')
      .order('name')
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setWorkspaceError('Workspaceを取得できませんでした。');
          setWorkspaces([]);
          setSelectedWorkspaceId(null);
        } else {
          const rows = (data ?? []) as WorkspaceRow[];
          const nextWorkspaces = rows.map((row) => ({ id: row.id, name: row.name, orgCode: row.org_code }));
          setWorkspaces(nextWorkspaces);
          setSelectedWorkspaceId((current) => nextWorkspaces.some((workspace) => workspace.id === current) ? current : nextWorkspaces[0]?.id ?? null);
        }
        setWorkspaceLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session]);

  useEffect(() => {
    if (!session || !supabase || !selectedWorkspaceId) {
      setProjects([]);
      setProjectsLoading(false);
      setProjectsError('');
      return;
    }

    let active = true;
    const client = supabase;
    const loadProjects = () => {
      setProjectsLoading(true);
      setProjectsError('');
      client
        .from('projects')
        .select('id, org_id, project_code, name, status, location, started_on')
        .eq('org_id', selectedWorkspaceId)
        .order('started_on', { ascending: false })
        .then(({ data, error }) => {
          if (!active) return;
          if (error) {
            setProjectsError('現場一覧を取得できませんでした。');
            setProjects([]);
          } else {
            const rows = (data ?? []) as ProjectRow[];
            setProjects(rows.map((row) => ({
              id: row.id,
              orgId: row.org_id,
              projectCode: row.project_code,
              name: row.name,
              status: row.status,
              location: row.location,
              startedOn: row.started_on,
            })));
          }
          setProjectsLoading(false);
        });
    };

    loadProjects();

    return () => {
      active = false;
    };
  }, [session, selectedWorkspaceId, projectsRetryKey]);

  const pendingCount = photos.filter((photo) => photo.status !== 'complete').length;
  const completePhotos = photos.filter((photo) => photo.status === 'complete');
  const selectedWorkspace = workspaces.find((workspace) => workspace.id === selectedWorkspaceId);
  const userName = session?.user.user_metadata?.display_name || session?.user.email?.split('@')[0] || 'FieldCoreユーザー';

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleLogin = async (email: string, password: string) => {
    setLoginLoading(true);
    setAuthError('');
    if (!supabase) {
      setAuthError('Supabaseの接続設定を読み込めませんでした。');
      setLoginLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError('メールアドレスまたはパスワードを確認してください。');
    setLoginLoading(false);
  };

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const nextPhoto: Photo = {
      id: `photo-${Date.now()}`,
      src: URL.createObjectURL(file),
      title: file.name,
      date: '2026/12/23 10:16',
      photographer: 'デモ職人',
      status: 'pending',
      folder: '送信待ち / 本日の撮影',
    };

    setPhotos((current) => [nextPhoto, ...current]);
    notify('写真を送信待ちに保存しました');
    event.target.value = '';
  };

  const retryUpload = (photoId: string) => {
    setPhotos((current) => current.map((photo) => photo.id === photoId ? { ...photo, status: 'pending' } : photo));
    notify('送信を再開しました');
  };

  const handleMessageSubmit = () => {
    const body = messageDraft.trim();
    if (!body) return;

    setMessages((current) => [
      {
        id: `message-${Date.now()}`,
        author: userName,
        initials: userName.slice(0, 2),
        role: '現場担当',
        time: 'たった今',
        body,
        tone: 'green',
      },
      ...current,
    ]);
    setMessageDraft('');
    notify('現場フィードに投稿しました');
  };

  const selectView = (view: View) => {
    setActiveView(view);
    setMobileNavOpen(false);
  };

  if (authLoading) {
    return <main className="auth-shell"><div className="auth-loading">ログイン状態を確認しています…</div></main>;
  }

  if (!session) {
    return <AuthScreen loading={loginLoading} error={authError} onSubmit={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        mobileNavOpen={mobileNavOpen}
        onNavigate={selectView}
        onClose={() => setMobileNavOpen(false)}
        onNotify={notify}
        workspaces={workspaces}
        selectedWorkspaceId={selectedWorkspaceId}
        workspaceLoading={workspaceLoading}
        workspaceError={workspaceError}
        onWorkspaceChange={setSelectedWorkspaceId}
      />

      <main className="main-area">
        <Topbar
          isOnline={isOnline}
          workspaceName={selectedWorkspace?.name ?? 'Workspace'}
          userName={userName}
          workspaces={workspaces}
          selectedWorkspaceId={selectedWorkspaceId}
          onWorkspaceChange={setSelectedWorkspaceId}
          onOpenMenu={() => setMobileNavOpen(true)}
          onToggleConnection={() => setIsOnline((value) => !value)}
          onNotify={notify}
        />

        <div className="content-wrap">
          {activeView === 'overview' && (
            <OverviewView
              workspaceName={selectedWorkspace?.name ?? 'Workspace'}
              projects={projects}
              projectsLoading={projectsLoading || workspaceLoading}
              projectsError={projectsError || workspaceError}
              onRetry={() => setProjectsRetryKey((key) => key + 1)}
              onCreateSite={() => notify('現場の新規作成は準備中です')}
              pendingCount={pendingCount}
              completePhotos={completePhotos}
              messages={messages}
              onSelectView={selectView}
              onUpload={() => uploadInputRef.current?.click()}
              isOnline={isOnline}
            />
          )}
          {activeView === 'photos' && (
            <PhotosView photos={photos} onUpload={() => uploadInputRef.current?.click()} onRetry={retryUpload} />
          )}
          {activeView === 'drawings' && <DrawingsView onNotify={notify} />}
          {activeView === 'feed' && (
            <FeedView messages={messages} draft={messageDraft} onDraftChange={setMessageDraft} onSubmit={handleMessageSubmit} />
          )}
          {activeView === 'sync' && <SyncView photos={photos} onRetry={retryUpload} isOnline={isOnline} />}
          {activeView === 'future' && <FutureView />}
        </div>
      </main>

      <input ref={uploadInputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,application/pdf" onChange={handlePhotoUpload} />
      {toast ? <div className="toast"><Check size={16} /> {toast}</div> : null}
    </div>
  );
}

export default App;
