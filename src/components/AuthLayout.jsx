import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fashionCollections } from '../data/fashionCollections.js';

export default function AuthLayout({ eyebrow, title, description, children, collection = fashionCollections[2], quote = 'Your Wardrobe.\nYour Rules.\nYour Style.' }) {
  const model = collection.looks[0];
  return <main className="login-page">
    <header className="login-topline"><Link to="/collections" className="brand-lockup"><span className="brand-mark">f<span>.</span></span><span><strong>fitcheck</strong><small>YOUR DIGITAL CLOSET</small></span></Link><Link className="login-back" to="/collections"><ArrowLeft size={15} /> Explore public edits</Link></header>
    <div className="login-layout"><section className="login-visual"><img src={collection.image} alt={`AI-generated fictional fashion model ${model.model}, wearing ${model.outfit}`} /><div className="login-visual-caption"><span>FITCHECK EDITORIAL / {collection.id.toUpperCase()}</span><strong>{quote.split('\n').map((line) => <span key={line}>{line}<br /></span>)}</strong><small>APNE KAPDE · APNA STYLE · APNI PEHCHAAN</small></div><span className="login-visual-seal">FC<br /><small>✦</small></span></section>
      <section className="login-form-panel"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p className="login-lede">{description}</p>{children}</section>
    </div>
  </main>;
}