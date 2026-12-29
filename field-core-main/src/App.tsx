import { useRef, useState, type ChangeEvent } from 'react';
import { Check } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { initialMessages, initialPhotos } from '@/data';
import { useOrganizations } from '@/lib/workspaces';
import DrawingsView from '@/views/DrawingsView';
import FeedView from '@/views/FeedView';
import FutureView from '@/views/FutureView';
import OverviewView from '@/views/OverviewView';
import PhotosView from '@/views/PhotosView';
import ProjectsView from '@/views/ProjectsView';
import SyncView from '@/views/SyncView';
import type { Message, Photo, View } from '@/types';

type AppProps = {
  userId: string;
  userName: string;
  onSignOut: () => void;
};

function App({ userId, userName, onSignOut }: AppProps) {
  const [activeView, setActiveView] = useState<View>('overview');
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const { data: organizations, error: workspacesError, isLoading: workspacesLoading } = useOrganizations(userId);
  const workspace = organizations?.find((organization) => organization.id === selectedWorkspaceId) ?? organizations?.[0];
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [messageDraft, setMessageDraft] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [toast, setToast] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const pendingCount = photos.filter((photo) => photo.status !== 'complete').length;
  const completePhotos = photos.filter((photo) => photo.status === 'complete');

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const nextPhoto: Photo = {
      id: `photo-${Date.now()}`,
      src: URL.createObjectURL(file),
      title: file.name,
      date: '2026/12/23 10:16',
      photographer: '山田 太郎',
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
        author: '山田 太郎',
        initials: 'YT',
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

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        mobileNavOpen={mobileNavOpen}
        onNavigate={selectView}
        onClose={() => setMobileNavOpen(false)}
        onNotify={notify}
        organizations={organizations}
        workspaceId={workspace?.id ?? null}
        workspacesLoading={workspacesLoading}
        workspacesError={workspacesError}
        onSelectWorkspace={setSelectedWorkspaceId}
      />

      <main className="main-area">
        <Topbar
          isOnline={isOnline}
          onOpenMenu={() => setMobileNavOpen(true)}
          onToggleConnection={() => setIsOnline((value) => !value)}
          onNotify={notify}
          userName={userName}
          onSignOut={onSignOut}
        />

        <div className="content-wrap">
          {activeView === 'overview' && (
            <OverviewView
              pendingCount={pendingCount}
              completePhotos={completePhotos}
              messages={messages}
              onSelectView={selectView}
              onUpload={() => uploadInputRef.current?.click()}
              isOnline={isOnline}
            />
          )}
          {activeView === 'projects' && (
            <ProjectsView userId={userId} workspaceId={workspace?.id ?? null} workspaceName={workspace?.name ?? ''} />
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
