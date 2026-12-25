import {
  ArrowUpRight,
  ChevronDown,
  FileImage,
  FolderOpen,
  ListFilter,
  MoreHorizontal,
  Search,
  ShieldCheck,
  UploadCloud,
  Users,
} from 'lucide-react';

function DrawingsView({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="page-enter"><section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PROJECT FILES / DRAWINGS</div><h1>図面</h1><p>最新の図面を確認し、現場で必要な情報へすぐアクセスできます。</p></div><div className="heading-actions"><button className="button button-secondary" type="button" onClick={() => onNotify('図面の並び替えは準備中です')}><ListFilter size={17} /> 並び替え</button><button className="button button-primary" type="button" onClick={() => onNotify('図面アップロードは準備中です')}><UploadCloud size={17} /> 図面を追加</button></div></section><div className="drawing-layout"><aside className="drawing-list panel"><div className="drawing-list-heading"><div><h3>図面一覧</h3><span>24ファイル / 更新順</span></div><Search size={17} /></div>{['A-101 平面図 1F', 'A-201 立面図 南側', 'S-301 地下躯体 配筋', 'M-102 空調設備 配置図'].map((name, index) => <button className={`drawing-row ${index === 0 ? 'drawing-row-active' : ''}`} type="button" key={name} onClick={() => onNotify(`${name}を表示中`)}><span className="drawing-file-icon"><FileImage size={17} /></span><span><strong>{name}</strong><small>{index === 0 ? '最新版 / 2時間前' : `Rev.${index + 2} / ${index + 1}日前`}</small></span><ChevronDown size={15} /></button>)}<button className="drawing-folder-link" type="button" onClick={() => onNotify('共有資料を表示します')}><FolderOpen size={16} /> 共有資料を見る <ArrowUpRight size={14} /></button></aside><section className="drawing-viewer panel"><div className="viewer-toolbar"><div><span className="viewer-badge">A-101</span><strong>平面図 1F</strong><span className="viewer-revision">Rev. 04</span></div><div className="viewer-actions"><button className="icon-button" type="button" onClick={() => onNotify('図面をダウンロードします')} aria-label="ダウンロード"><UploadCloud size={17} /></button><button className="icon-button" type="button" onClick={() => onNotify('図面を共有します')} aria-label="共有"><Users size={17} /></button><button className="icon-button" type="button" onClick={() => onNotify('図面メニューを開きます')} aria-label="その他"><MoreHorizontal size={18} /></button></div></div><div className="blueprint-canvas"><div className="blueprint-grid" /><div className="blueprint-title">青葉駅前再開発計画 <span>1F PLAN / A-101</span></div><div className="blueprint-outline outline-main" /><div className="blueprint-outline outline-inner" /><div className="blueprint-room room-a">エントランス<br /><small>ENTRANCE</small></div><div className="blueprint-room room-b">店舗区画 A<br /><small>RETAIL A</small></div><div className="blueprint-room room-c">共用ホール<br /><small>COMMON HALL</small></div><div className="blueprint-room room-d">EV<br /><small>CORE</small></div><div className="blueprint-note note-a"><span />開口部確認</div><div className="blueprint-note note-b"><span />搬入口</div><div className="blueprint-scale">1 : 100 <span>北</span></div></div><div className="viewer-footer"><span><ShieldCheck size={15} /> 最新版を表示中</span><span>最終更新: 2026/12/23 08:06 / 佐藤 美咲</span><div className="zoom-control"><button type="button" onClick={() => onNotify('縮小しました')}>−</button><span>100%</span><button type="button" onClick={() => onNotify('拡大しました')}>＋</button></div></div></section></div></div>;
}

export default DrawingsView;
