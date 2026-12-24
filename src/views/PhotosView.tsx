import {
  Check,
  CloudOff,
  CloudUpload,
  ListFilter,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { Photo } from '@/types';

function PhotoCard({ photo, onRetry }: { photo: Photo; onRetry: (id: string) => void }) {
  return <article className="photo-card"><div className="photo-card-image"><img src={photo.src} alt={photo.title} /><div className="photo-card-top"><span className={`asset-status status-${photo.status}`}>{photo.status === 'complete' ? <><Check size={12} /> 完了</> : photo.status === 'pending' ? <><CloudUpload size={12} /> 送信待ち</> : <><CloudOff size={12} /> 再試行</>}</span><button className="photo-menu" type="button" aria-label="写真メニュー"><MoreHorizontal size={18} /></button></div>{photo.status === 'retry' ? <button className="retry-overlay" type="button" onClick={() => onRetry(photo.id)}><RefreshCw size={16} /> 送信を再試行</button> : null}</div><div className="photo-card-body"><h3>{photo.title}</h3><p>{photo.folder}</p><div className="photo-card-meta"><span className="avatar avatar-tiny">{photo.photographer.slice(0, 1)}</span><span>{photo.photographer}</span><span className="meta-separator" /><span>{photo.date}</span></div></div></article>;
}

type PhotosProps = {
  photos: Photo[];
  onUpload: () => void;
  onRetry: (id: string) => void;
};

function PhotosView({ photos, onUpload, onRetry }: PhotosProps) {
  const complete = photos.filter((photo) => photo.status === 'complete');
  return <div className="page-enter"><section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PROJECT FILES / PHOTOS</div><h1>現場写真</h1><p>撮影情報と送信状態を確認できます。</p></div><div className="heading-actions"><button className="button button-secondary" type="button"><ListFilter size={17} /> 絞り込み</button><button className="button button-primary" type="button" onClick={onUpload}><Plus size={18} /> 写真を追加</button></div></section><div className="view-toolbar"><div className="toolbar-tabs"><span className="toolbar-tab active">すべて <b>{photos.length}</b></span><span className="toolbar-tab">今日 <b>12</b></span><span className="toolbar-tab">送信待ち <b>{photos.length - complete.length}</b></span></div><div className="toolbar-note"><ShieldCheck size={15} /> 撮影者・日時を自動記録</div></div><section className="photo-grid">{photos.map((photo) => <PhotoCard photo={photo} key={photo.id} onRetry={onRetry} />)}<button className="add-photo-card" type="button" onClick={onUpload}><span><Plus size={24} /></span><strong>写真を追加</strong><small>JPEG / PNG / PDF</small></button></section></div>;
}

export default PhotosView;
