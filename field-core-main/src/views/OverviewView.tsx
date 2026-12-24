import {
  Activity,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  CloudUpload,
  FileImage,
  FolderOpen,
  MapPin,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { MetricCard, MiniMessage, PanelHeading } from '@/components/common';
import { folders } from '@/data';
import type { Message, Photo, View } from '@/types';

type OverviewProps = {
  pendingCount: number;
  completePhotos: Photo[];
  messages: Message[];
  onSelectView: (view: View) => void;
  onUpload: () => void;
  isOnline: boolean;
};

function OverviewView({ pendingCount, completePhotos, messages, onSelectView, onUpload, isOnline }: OverviewProps) {
  return (
    <div className="page-enter">
      <section className="page-heading overview-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> TODAY / 2026.12.23</div>
          <h1>本日の現場状況</h1>
          <p>青葉駅前再開発計画の最新状況を確認できます。</p>
        </div>
        <div className="heading-actions">
          <button className="button button-secondary" type="button" onClick={() => onSelectView('drawings')}><FileImage size={17} /> 図面を見る</button>
          <button className="button button-primary" type="button" onClick={onUpload}><Plus size={18} /> 写真を追加</button>
        </div>
      </section>

      <section className="site-banner">
        <div className="site-banner-main">
          <div className="site-icon"><MapPin size={20} /></div>
          <div>
            <div className="site-kicker">CURRENT PROJECT</div>
            <h2>青葉駅前再開発計画 <span>AOBA-2026</span></h2>
            <p><MapPin size={14} /> 神奈川県横浜市青葉区青葉台 1-14-8 <span className="dot-separator" /> 現場責任者 佐藤 美咲</p>
          </div>
        </div>
        <div className="site-banner-status"><span className="live-dot" /> 稼働中 <ChevronDown size={15} /></div>
      </section>

      <section className="metrics-grid">
        <MetricCard label="今日の現場写真" value="12" unit="枚" detail="昨日より 4枚多い" icon={Camera} tone="navy" trend="up" />
        <MetricCard label="送信待ち" value={String(pendingCount)} unit="件" detail={isOnline ? '接続時に自動送信' : '端末に安全に保存中'} icon={CloudUpload} tone="amber" trend="steady" />
        <MetricCard label="図面・資料" value="42" unit="件" detail="3フォルダで管理中" icon={FolderOpen} tone="green" trend="steady" />
        <MetricCard label="未読の連絡" value="6" unit="件" detail="確認が必要な項目" icon={MessageSquare} tone="red" trend="alert" />
      </section>

      <div className="overview-grid">
        <section className="panel photo-panel">
          <PanelHeading title="最近の現場写真" subtitle="現場写真 / 今日" actionLabel="すべて見る" onAction={() => onSelectView('photos')} />
          <div className="photo-mosaic">
            {completePhotos.slice(0, 3).map((photo, index) => (
              <article className={`photo-tile photo-tile-${index + 1}`} key={photo.id}>
                <img src={photo.src} alt={photo.title} />
                <div className="photo-tile-overlay" />
                <div className="photo-tile-info"><strong>{photo.title}</strong><span>{photo.date}</span></div>
                <span className="photo-tile-index">0{index + 1}</span>
              </article>
            ))}
          </div>
          <div className="panel-footer-row"><span><span className="green-dot" /> 最終同期 2分前</span><button className="text-button" type="button" onClick={() => onSelectView('photos')}>写真一覧へ <ArrowUpRight size={15} /></button></div>
        </section>

        <section className="panel feed-panel">
          <PanelHeading title="現場フィード" subtitle="青葉駅前再開発計画" actionLabel="すべて見る" onAction={() => onSelectView('feed')} />
          <div className="mini-feed-list">
            {messages.slice(0, 3).map((message) => <MiniMessage message={message} key={message.id} />)}
          </div>
          <button className="feed-compose-button" type="button" onClick={() => onSelectView('feed')}><Plus size={17} /> 現場に連絡を投稿する</button>
        </section>
      </div>

      <section className="bottom-grid">
        <section className="panel folder-panel">
          <PanelHeading title="現場フォルダ" subtitle="PROJECT FILES" actionLabel="管理" onAction={() => onSelectView('photos')} />
          <div className="folder-list">
            {folders.map((folder) => {
              const Icon = folder.icon;
              return <button className="folder-row" type="button" key={folder.name} onClick={() => onSelectView(folder.name === '図面' ? 'drawings' : 'photos')}><span className={`folder-icon folder-${folder.color}`}><Icon size={18} /></span><span><strong>{folder.name}</strong><small>{folder.detail}</small></span><ArrowUpRight size={16} /></button>;
            })}
          </div>
        </section>
        <section className="panel readiness-panel">
          <div className="readiness-header"><div><div className="panel-kicker">SITE READINESS</div><h3>今日の準備状況</h3></div><Activity size={19} /></div>
          <div className="readiness-progress"><span style={{ width: '78%' }} /></div>
          <div className="readiness-value"><strong>78%</strong><span>4 / 5 タスク完了</span></div>
          <div className="readiness-task"><span className="task-check"><Check size={13} /></span><span>朝礼・作業前確認</span><small>完了</small></div>
          <div className="readiness-task"><span className="task-check"><Check size={13} /></span><span>安全書類の確認</span><small>完了</small></div>
          <div className="readiness-task task-pending"><span className="task-circle" /><span>北側開口部の再確認</span><small>午後</small></div>
        </section>
      </section>
    </div>
  );
}

export default OverviewView;
