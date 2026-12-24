import { Bell, ChevronDown, CloudOff, CloudUpload, Menu } from 'lucide-react';

type TopbarProps = {
  isOnline: boolean;
  onOpenMenu: () => void;
  onToggleConnection: () => void;
  onNotify: (message: string) => void;
};

function Topbar({ isOnline, onOpenMenu, onToggleConnection, onNotify }: TopbarProps) {
  return (
    <header className="topbar">
      <button className="mobile-menu-button" type="button" onClick={onOpenMenu} aria-label="メニューを開く">
        <Menu size={22} />
      </button>
      <div className="breadcrumb">
        <span>東亜建設株式会社</span>
        <span className="breadcrumb-separator">/</span>
        <strong>青葉駅前再開発計画</strong>
      </div>
      <div className="topbar-actions">
        <button className={`connection-status ${isOnline ? 'connection-online' : 'connection-offline'}`} type="button" onClick={onToggleConnection}>
          {isOnline ? <CloudUpload size={15} /> : <CloudOff size={15} />}
          <span>{isOnline ? '同期済み' : 'オフライン'}</span>
        </button>
        <button className="icon-button notification-button" type="button" onClick={() => onNotify('新しい通知はありません')} aria-label="通知">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>
        <div className="user-chip">
          <div className="avatar avatar-small">YT</div>
          <div className="user-chip-copy"><strong>山田 太郎</strong><span>現場担当</span></div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );
}

export default Topbar;
