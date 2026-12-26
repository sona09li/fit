import { UserRound } from 'lucide-react';

export default function AvatarPreview({ items = [], photo, avatar = 'classic', className = '', scale = 100, offset = 0 }) {
  const layers = items.filter(Boolean);
  return <div className={`avatar-stage ${className}`}>
    <div className="avatar-backdrop-pattern" />
    {photo ? <img className="tryon-person" src={photo} alt="Your uploaded full-body photo" /> : <div className={`avatar-figure avatar-${avatar}`}><div className="avatar-head"><UserRound size={34} strokeWidth={1.1} /></div><div className="avatar-neck" /><div className="avatar-body" /><div className="avatar-arm arm-left" /><div className="avatar-arm arm-right" /><div className="avatar-leg leg-left" /><div className="avatar-leg leg-right" /></div>}
    <div className="avatar-clothes">{layers.map((item, index) => <img key={item.id} src={item.image} alt={item.name} className={`avatar-layer layer-${(item.category || '').toLowerCase().replace(/\s+/g, '-')}`} style={{ zIndex: index + 1, transform: `translateY(${offset}px) scale(${scale / 100})` }} />)}</div>
    {!layers.length && <span className="avatar-hint">Select pieces to style your look</span>}
    <span className="preview-disclaimer">2D LAYERED PREVIEW · NOT AI TRY-ON</span>
  </div>;
}