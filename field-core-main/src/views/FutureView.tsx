import { ArrowUpRight, FileImage, ListFilter, ShieldCheck, Zap } from 'lucide-react';
import { futureFeatures } from '@/data';

function FutureView() {
  return <div className="page-enter"><section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> EXTENSION SEAMS / ROADMAP</div><h1>拡張モジュール</h1><p>FieldCoreは、現場を止めずに必要な機能を段階的に追加できます。</p></div><span className="roadmap-badge">Phase 1 / Core MVP</span></section><section className="roadmap-intro"><div className="roadmap-intro-mark"><Zap size={24} /></div><div><span className="panel-kicker">DESIGNED TO GROW</span><h2>今は作りすぎず、あとから無理なく。</h2><p>写真・図面・連絡を中心に本番運用を始め、現場の声に合わせて機能を追加できます。今あるデータと操作は、そのまま次のモジュールへつながります。</p></div></section><section className="future-grid">{futureFeatures.map((feature) => { const Icon = feature.icon; return <article className="future-card" key={feature.title}><div className="future-card-icon"><Icon size={21} /></div><span className="future-phase">{feature.phase}</span><h3>{feature.title}</h3><p>{feature.detail}</p><span className="future-status">準備中 <ArrowUpRight size={15} /></span></article>; })}</section><section className="roadmap-line"><div className="roadmap-node current"><span>1</span><strong>Core MVP</strong><small>写真・図面・連絡</small></div><div className="roadmap-connector" /><div className="roadmap-node"><span>2</span><strong>現場DX</strong><small>黒板・真正性検証</small></div><div className="roadmap-connector" /><div className="roadmap-node"><span>3</span><strong>業務ワークフロー</strong><small>入退場・検査・納品</small></div></section></div>;
}

export default FutureView;
