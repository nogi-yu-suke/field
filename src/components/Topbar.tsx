import { Bell, ChevronDown, CloudOff, CloudUpload, Menu } from 'lucide-react';
import type { Workspace } from '@/types';

type TopbarProps = {
  isOnline: boolean;
  workspaceName: string;
  userName: string;
  workspaces: Workspace[];
  selectedWorkspaceId: string | null;
  onWorkspaceChange: (workspaceId: string) => void;
  onOpenMenu: () => void;
  onToggleConnection: () => void;
  onNotify: (message: string) => void;
};

function Topbar({ isOnline, workspaceName, userName, workspaces, selectedWorkspaceId, onWorkspaceChange, onOpenMenu, onToggleConnection, onNotify }: TopbarProps) {
  return (
    <header className="topbar">
      <button className="mobile-menu-button" type="button" onClick={onOpenMenu} aria-label="メニューを開く">
        <Menu size={22} />
      </button>
      <div className="breadcrumb">
        <span>{workspaceName}</span>
        <span className="breadcrumb-separator">/</span>
        <strong>現場一覧</strong>
      </div>
      <div className="topbar-actions">
        <label className="workspace-picker">
          <span className="workspace-picker-label">所属組織</span>
          <select
            aria-label="Workspaceを切り替え"
            value={selectedWorkspaceId ?? ''}
            onChange={(event) => onWorkspaceChange(event.target.value)}
            disabled={workspaces.length === 0}
          >
            {workspaces.length === 0 ? <option value="">{workspaceName}</option> : null}
            {workspaces.map((workspace) => <option value={workspace.id} key={workspace.id}>{workspace.name}</option>)}
          </select>
          <ChevronDown size={14} />
        </label>
        <button className={`connection-status ${isOnline ? 'connection-online' : 'connection-offline'}`} type="button" onClick={onToggleConnection}>
          {isOnline ? <CloudUpload size={15} /> : <CloudOff size={15} />}
          <span>{isOnline ? '同期済み' : 'オフライン'}</span>
        </button>
        <button className="icon-button notification-button" type="button" onClick={() => onNotify('新しい通知はありません')} aria-label="通知">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>
        <div className="user-chip">
          <div className="avatar avatar-small">{userName.slice(0, 2)}</div>
          <div className="user-chip-copy"><strong>{userName}</strong><span>FieldCoreユーザー</span></div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );
}

export default Topbar;
