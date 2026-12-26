import { useState } from 'react';
import { Heart, ArrowUpRight } from 'lucide-react';
import Modal from './Modal.jsx';

export default function OutfitCard({ outfit, clothes = [], onOpen, onToggleFavourite, showOccasion = false }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const items = (outfit.items || []).map((id) => clothes.find((item) => item.id === id)).filter(Boolean);
  const images = items.length ? items.slice(0, 3).map((item) => item.image) : (outfit.images || []).slice(0, 3);
  const openDetails = onOpen || (() => setDetailsOpen(true));
  return (
    <>
    <article className="outfit-card" onClick={openDetails} role="button" tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && openDetails()}>
      <div className={`outfit-image-grid image-count-${images.length}`}>{images.length ? images.map((image, index) => <img key={`${image}-${index}`} src={image} alt="" />) : <div className="outfit-empty-art">✿</div>}</div>
      <div className="outfit-card-meta"><div><h3>{outfit.name}</h3><span>{showOccasion ? outfit.occasion : (outfit.description || 'A look made by you')}</span></div><button className="tiny-arrow" aria-label="Open outfit" onClick={(event) => { event.stopPropagation(); openDetails(); }}><ArrowUpRight size={17} /></button></div>
      {onToggleFavourite && <button className={`outfit-fav${outfit.favourite ? ' is-favourite' : ''}`} onClick={(event) => { event.stopPropagation(); onToggleFavourite(outfit.id); }} aria-label={outfit.favourite ? 'Remove outfit from favourites' : 'Add outfit to favourites'}><Heart size={15} fill={outfit.favourite ? 'currentColor' : 'none'} /></button>}
    </article>
    {detailsOpen && <Modal title={outfit.name} eyebrow={showOccasion ? outfit.occasion?.toUpperCase() || 'YOUR SAVED LOOK' : 'YOUR SAVED LOOK'} onClose={() => setDetailsOpen(false)} wide><div className="outfit-detail-content"><div className="outfit-detail-items">{items.map((item) => <div key={item.id}><img src={item.image} alt={item.name} /><span>{item.category}</span><strong>{item.name}</strong><small>{item.colour}</small></div>)}</div><div className="outfit-detail-note"><span className="eyebrow">THE LOOK</span><p>{outfit.description || 'A combination put together in your FitCheck closet.'}</p>{outfit.colours?.length > 0 && <div className="outfit-detail-colours">{outfit.colours.map((colour) => <span key={colour}>{colour}</span>)}</div>}</div></div></Modal>}
    </>
  );
}