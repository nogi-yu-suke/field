import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import type { Message } from '@/types';

export function MetricCard({ label, value, unit, detail, icon: Icon, tone, trend }: { label: string; value: string; unit: string; detail: string; icon: LucideIcon; tone: string; trend: 'up' | 'steady' | 'alert' }) {
  return <article className="metric-card"><div className={`metric-icon metric-${tone}`}><Icon size={19} /></div><div className="metric-copy"><span>{label}</span><div><strong>{value}</strong><small>{unit}</small>{trend === 'up' ? <span className="metric-trend trend-up">+4</span> : null}{trend === 'alert' ? <span className="metric-trend trend-alert">対応</span> : null}</div><p>{detail}</p></div></article>;
}

export function PanelHeading({ title, subtitle, actionLabel, onAction }: { title: string; subtitle: string; actionLabel: string; onAction: () => void }) {
  return <div className="panel-heading"><div><h3>{title}</h3><span>{subtitle}</span></div><button className="text-button" type="button" onClick={onAction}>{actionLabel} <ArrowUpRight size={15} /></button></div>;
}

export function MiniMessage({ message }: { message: Message }) {
  return <article className="mini-message"><div className={`avatar avatar-${message.tone}`}>{message.initials}</div><div className="mini-message-copy"><div><strong>{message.author}</strong><span>{message.time}</span></div><p>{message.body}</p></div></article>;
}
