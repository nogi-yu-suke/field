import {
  Check,
  CloudOff,
  CloudUpload,
  RefreshCw,
} from 'lucide-react';
import type { Photo } from '@/types';

type SyncProps = {
  photos: Photo[];
  onRetry: (id: string) => void;
  isOnline: boolean;
};

function SyncView({ photos, onRetry, isOnline }: SyncProps) {
  const pending = photos.filter((photo) => photo.status !== 'complete');
  return <div className="page-enter"><section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> LOCAL-FIRST / SYNC OUTBOX</div><h1>送信待ち</h1><p>通信が不安定でも、現場の記録を失わずに再開できます。</p></div><div className={`sync-hero-status ${isOnline ? 'is-online' : 'is-offline'}`}>{isOnline ? <CloudUpload size={18} /> : <CloudOff size={18} />}<span>{isOnline ? '接続中 / 自動送信' : 'オフライン / ローカル保存'}</span></div></section><section className="sync-summary"><div className="sync-summary-icon"><CloudUpload size={22} /></div><div><strong>{pending.length}件</strong><span>の記録が送信待ちです</span></div><div className="sync-summary-line"><span style={{ width: pending.length ? '54%' : '100%' }} /></div><span className="sync-summary-note">再接続時に自動で再開</span></section><section className="sync-list panel"><div className="sync-list-header"><div><h3>送信キュー</h3><span>端末に安全に保存されています</span></div><button className="button button-secondary button-small" type="button"><RefreshCw size={15} /> 更新</button></div>{pending.length ? pending.map((photo) => <div className="sync-row" key={photo.id}><div className="sync-thumb"><img src={photo.src} alt="" /></div><div className="sync-row-copy"><strong>{photo.title}</strong><span>{photo.folder} <i /> {photo.date}</span></div><span className={`asset-status status-${photo.status}`}>{photo.status === 'retry' ? '再試行' : '送信待ち'}</span><button className="sync-retry" type="button" onClick={() => onRetry(photo.id)}><RefreshCw size={15} /> 再開</button></div>) : <div className="empty-state"><Check size={24} /><strong>送信待ちはありません</strong><span>現場の記録はすべて同期されています。</span></div>}</section></div>;
}

export default SyncView;
