import { Settings2, ShieldCheck, X, Zap } from 'lucide-react';
import WorkspaceSwitcher from '@/components/WorkspaceSwitcher';
import { navItems } from '@/data';
import type { Organization } from '@/lib/workspaces';
import type { View } from '@/types';

type SidebarProps = {
  activeView: View;
  mobileNavOpen: boolean;
  onNavigate: (view: View) => void;
  onClose: () => void;
  onNotify: (message: string) => void;
  organizations: Organization[] | undefined;
  workspaceId: string | null;
  workspacesLoading: boolean;
  workspacesError: unknown;
  onSelectWorkspace: (organizationId: string) => void;
};

function Sidebar({
  activeView,
  mobileNavOpen,
  onNavigate,
  onClose,
  onNotify,
  organizations,
  workspaceId,
  workspacesLoading,
  workspacesError,
  onSelectWorkspace,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><span>F</span></div>
        <div>
          <div className="brand-name">FieldCore</div>
          <div className="brand-subtitle">FIELD OPERATIONS</div>
        </div>
        <button className="icon-button sidebar-close" type="button" onClick={onClose} aria-label="メニューを閉じる">
          <X size={18} />
        </button>
      </div>

      <WorkspaceSwitcher
        organizations={organizations}
        selectedId={workspaceId}
        isLoading={workspacesLoading}
        error={workspacesError}
        onSelect={onSelectWorkspace}
      />

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="primary-nav" aria-label="メインナビゲーション">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              className={`nav-item ${activeView === item.id ? 'nav-item-active' : ''}`}
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={19} strokeWidth={1.9} />
              <span className="nav-copy">
                <strong>{item.label}</strong>
                <small>{item.caption}</small>
              </span>
              {item.count ? <span className="nav-count">{item.count}</span> : null}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-label future-label">EXTENSIONS</div>
      <button className={`nav-item ${activeView === 'future' ? 'nav-item-active' : ''}`} type="button" onClick={() => onNavigate('future')}>
        <Zap size={19} strokeWidth={1.9} />
        <span className="nav-copy">
          <strong>拡張モジュール</strong>
          <small>Extension seams</small>
        </span>
        <span className="phase-pill">後で追加</span>
      </button>

      <div className="sidebar-footer">
        <div className="offline-card">
          <div className="offline-card-icon"><ShieldCheck size={17} /></div>
          <div>
            <strong>安全に保護されています</strong>
            <span>会社単位のアクセス管理</span>
          </div>
        </div>
        <button className="settings-link" type="button" onClick={() => onNotify('設定画面は準備中です')}>
          <Settings2 size={17} /> 設定・ヘルプ
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
