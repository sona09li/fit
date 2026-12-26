import { Heart, MoreHorizontal } from 'lucide-react';

export default function ClothingCard({ item, onFavourite, onEdit, onDelete, compact = false }) {
  return (
    <article className={`clothing-card${compact ? ' compact' : ''}`}>
      <div className="clothing-image-wrap"><img src={item.image} alt={item.name} loading="lazy" /><button className={`heart-button${item.favourite ? ' is-favourite' : ''}`} onClick={() => onFavourite?.(item.id)} aria-label={item.favourite ? 'Remove from favourites' : 'Add to favourites'}><Heart size={17} fill={item.favourite ? 'currentColor' : 'none'} /></button>
        {(onEdit || onDelete) && <details className="card-menu"><summary aria-label="Clothing actions"><MoreHorizontal size={19} /></summary><div className="menu-popover">{onEdit && <button onClick={() => onEdit(item)}>Edit item</button>}{onDelete && <button className="danger-text" onClick={() => onDelete(item.id)}>Delete item</button>}</div></details>}
      </div>
      <div className="clothing-meta"><div><h3>{item.name}</h3><span>{item.category} <b>·</b> {item.colour}</span></div><i className="colour-dot" style={{ backgroundColor: item.colourHex || '#c76b48' }} /></div>
    </article>
  );
}