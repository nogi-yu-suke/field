import {
  ArrowUpRight,
  Bell,
  ListFilter,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Send,
  Users,
} from 'lucide-react';
import type { Message } from '@/types';

function FeedMessage({ message }: { message: Message }) {
  return <article className="feed-message panel"><div className={`avatar avatar-${message.tone}`}>{message.initials}</div><div className="feed-message-content"><div className="feed-message-meta"><div><strong>{message.author}</strong><span>{message.role}</span></div><time>{message.time}</time></div><p>{message.body}</p><div className="feed-message-actions"><button type="button"><span className="reaction-dot" /> 確認しました</button><button type="button"><MessageSquare size={14} /> 返信 {message.replies ? `(${message.replies})` : ''}</button><button type="button"><MoreHorizontal size={16} /></button></div></div></article>;
}

type FeedProps = {
  messages: Message[];
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
};

function FeedView({ messages, draft, onDraftChange, onSubmit }: FeedProps) {
  return <div className="page-enter"><section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PROJECT COMMUNICATION</div><h1>現場フィード</h1><p>現場に関する連絡を、チーム全員で共有できます。</p></div><button className="button button-primary" type="button" onClick={() => document.getElementById('message-composer')?.focus()}><Plus size={18} /> 連絡を投稿</button></section><div className="feed-layout"><section className="feed-main"><div className="feed-filter-row"><div className="toolbar-tabs"><span className="toolbar-tab active">すべて <b>18</b></span><span className="toolbar-tab">お知らせ <b>4</b></span><span className="toolbar-tab">作業報告 <b>14</b></span></div><button className="filter-button" type="button"><ListFilter size={15} /> フィルター</button></div>{messages.map((message) => <FeedMessage message={message} key={message.id} />)}</section><aside className="feed-aside"><div className="panel alert-panel"><div className="alert-icon"><Bell size={18} /></div><div><span className="panel-kicker">ACTION REQUIRED</span><h3>確認が必要な連絡</h3><p>北側開口部の再確認が1件あります。午後の作業前に確認してください。</p><button className="text-button" type="button">確認する <ArrowUpRight size={15} /></button></div></div><div className="panel participants-panel"><div className="panel-heading"><div><h3>参加メンバー</h3><span>青葉駅前再開発計画</span></div><Users size={17} /></div><div className="participant-stack"><div className="avatar avatar-navy">SM</div><div className="avatar avatar-green">TH</div><div className="avatar avatar-amber">YN</div><div className="avatar avatar-light">+8</div></div><p>11名がこの現場に参加中</p></div></aside></div><div className="composer panel"><div className="avatar avatar-green">YT</div><div className="composer-input"><input id="message-composer" value={draft} onChange={(event) => onDraftChange(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); onSubmit(); } }} placeholder="現場への連絡を入力..." /><div className="composer-actions"><button type="button"><Paperclip size={17} /> 添付</button><button className="button button-primary button-small" type="button" onClick={onSubmit}><Send size={15} /> 投稿する</button></div></div></div></div>;
}

export default FeedView;
