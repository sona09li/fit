import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { fashionCollections } from '../data/fashionCollections.js';

export default function FashionCollection() {
  const { slug } = useParams();
  const collection = fashionCollections.find((item) => item.id === slug);
  if (!collection) return <Navigate to="/collections" replace />;

  return <div className="fashion-collection-page">
    <Link className="back-link fashion-back-link" to="/collections"><ArrowLeft size={16} /> All fashion edits</Link>
    <section className="fashion-detail-hero">
      <div className="fashion-detail-copy"><span className="eyebrow">FITCHECK EDITORIAL · FICTIONAL AI MODELS</span><h1>{collection.name}<span className="title-dot">.</span></h1><h2>{collection.subtitle}</h2><p>{collection.description}</p><div className="fashion-model-names"><span>THE CAST</span>{[...new Set(collection.looks.map((look) => look.model))].map((model) => <i key={model}>{model}</i>)}</div><div className="fashion-detail-actions"><Link className="button button-wine" to="/studio">Style your own look <ArrowRight size={15} /></Link><Link className="detail-text-link" to="/colours">Explore the palette <ArrowUpRight size={15} /></Link></div></div>
      <div className="fashion-detail-cover"><img src={collection.image} alt={`AI-generated fashion editorial featuring fictional model ${collection.looks[0].model}: ${collection.looks[0].outfit}`} /><div className="fashion-cover-credit"><Sparkles size={13} /> AI-GENERATED MODEL · {collection.looks[0].model.toUpperCase()}</div></div>
    </section>
    <section className="fashion-category-band"><div><span className="eyebrow">IN THIS EDIT</span><h2>Everyday roots, modern rhythm.</h2></div><div className="fashion-category-tags">{collection.categories.map((category) => <span key={category}>{category}</span>)}</div></section>
    <section className="lookbook-section"><div className="section-heading"><div><span className="eyebrow">FICTIONAL MODELS · ORIGINAL AI IMAGERY</span><h2>The lookbook</h2></div><span className="editorial-note">{collection.looks.length} LOOKS / FITCHECK STUDIO</span></div><div className="lookbook-grid">{collection.looks.map((look, index) => <article className="lookbook-card" key={look.name}><div className={`lookbook-image lookbook-tone-${index}`}><img src={look.image} alt={`AI-generated fashion photograph of fictional adult model ${look.model}, wearing ${look.outfit}`} loading={index === 0 ? 'eager' : 'lazy'} /><span className="lookbook-model">AI MODEL · {look.model.toUpperCase()}</span><span className="lookbook-index">0{index + 1}</span></div><div className="lookbook-copy"><span className="eyebrow">{collection.name.toUpperCase()} / LOOK 0{index + 1}</span><h3>{look.name}</h3><p>{look.outfit}</p></div></article>)}</div></section>
    <aside className="fictional-model-note"><Sparkles size={16} /><p>All models shown in this editorial are fictional AI-generated adults. These sample looks are inspiration only and are separate from your personal wardrobe.</p></aside>
  </div>;
}
