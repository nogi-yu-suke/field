import {
  Building2,
  Camera,
  CloudUpload,
  FileImage,
  FolderOpen,
  LayoutDashboard,
  ListFilter,
  MessageSquare,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { Message, NavItem, Photo } from '@/types';

export const photoSources = [
  'https://images.pexels.com/photos/8961133/pexels-photo-8961133.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/544971/pexels-photo-544971.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/8961146/pexels-photo-8961146.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/41195819/pexels-photo-41195819.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

export const navItems: NavItem[] = [
  { id: 'overview', label: '概要', caption: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: '現場一覧', caption: 'Projects', icon: Building2 },
  { id: 'photos', label: '現場写真', caption: 'Photos', icon: Camera, count: 128 },
  { id: 'drawings', label: '図面', caption: 'Drawings', icon: FileImage, count: 24 },
  { id: 'feed', label: '現場フィード', caption: 'Feed', icon: MessageSquare, count: 6 },
  { id: 'sync', label: '送信待ち', caption: 'Sync outbox', icon: CloudUpload, count: 3 },
];

export const initialPhotos: Photo[] = [
  {
    id: 'photo-01',
    src: photoSources[0],
    title: '地下躯体 配筋確認',
    date: '2026/12/23 09:42',
    photographer: '田中 恒一',
    status: 'complete',
    folder: '現場写真 / 地下躯体',
  },
  {
    id: 'photo-02',
    src: photoSources[1],
    title: '北側仮囲い 設置状況',
    date: '2026/12/23 08:18',
    photographer: '佐藤 美咲',
    status: 'complete',
    folder: '現場写真 / 外構',
  },
  {
    id: 'photo-03',
    src: photoSources[2],
    title: '朝礼後の作業確認',
    date: '2026/12/22 16:05',
    photographer: '山本 直樹',
    status: 'complete',
    folder: '現場写真 / 日報',
  },
  {
    id: 'photo-04',
    src: photoSources[3],
    title: '資材搬入 動線確認',
    date: '2026/12/22 13:27',
    photographer: '田中 恒一',
    status: 'retry',
    folder: '送信待ち / 搬入',
  },
];

export const initialMessages: Message[] = [
  {
    id: 'message-01',
    author: '佐藤 美咲',
    initials: 'SM',
    role: '現場監督',
    time: '12分前',
    body: '地下1階の配筋確認が完了しました。西側の開口部だけ、午後に再確認をお願いします。',
    tone: 'navy',
    replies: 2,
  },
  {
    id: 'message-02',
    author: '田中 恒一',
    initials: 'TH',
    role: '施工担当',
    time: '38分前',
    body: '明日の朝、型枠材が8:30に到着予定です。搬入口は北側で手配済みです。',
    tone: 'amber',
  },
  {
    id: 'message-03',
    author: '山本 直樹',
    initials: 'YN',
    role: '協力会社',
    time: '昨日 17:20',
    body: '本日の作業写真を追加しました。確認できたらリアクションをお願いします。',
    tone: 'green',
    replies: 4,
  },
];

export const folders = [
  { name: '現場写真', detail: '128ファイル', color: 'sand', icon: Camera },
  { name: '図面', detail: '24ファイル', color: 'blue', icon: FileImage },
  { name: '共有資料', detail: '18ファイル', color: 'green', icon: FolderOpen },
];

export const futureFeatures = [
  { title: '電子小黒板', detail: '撮影時の黒板合成とテンプレート管理', icon: FileImage, phase: 'Phase 2' },
  { title: 'JCOMSIA検証', detail: '写真の真正性を現場で検証・記録', icon: ShieldCheck, phase: 'Phase 2' },
  { title: '入退場・納品', detail: '署名付きQRによる現場ゲート管理', icon: Zap, phase: 'Phase 3' },
  { title: '検査ワークフロー', detail: '指摘から是正完了までを一元管理', icon: ListFilter, phase: 'Phase 3' },
];
