import { useMemo, useRef, useState } from 'react';
import { ChevronDown, Filter, Plus, Search, Shirt, Upload, X } from 'lucide-react';
import ClothingCard from '../components/ClothingCard.jsx';
import Modal from '../components/Modal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { compressImage } from '../utils/storage.js';

export const categories = ['Tops', 'Shirts', 'T-shirts', 'Jeans', 'Trousers', 'Skirts', 'Dresses', 'Kurtis', 'Sarees', 'Lehengas', 'Dupattas', 'Jackets', 'Footwear', 'Accessories', 'Bags'];
const colourNames = ['Black', 'Blue', 'Brown', 'Cream', 'Green', 'Maroon', 'Pink', 'Red', 'Sage', 'Terracotta', 'White', 'Wine', 'Yellow', 'Other'];
const colourHex = { Black: '#242322', Blue: '#527EA8', Brown: '#80583F', Cream: '#e8dcc5', Green: '#718769', Maroon: '#702d43', Pink: '#e8acb3', Red: '#c84d46', Sage: '#a8b69a', Terracotta: '#c76b48', White: '#fffefa', Wine: '#702d43', Yellow: '#e9ad36', Other: '#c76b48' };

function ClothingForm({ onClose, editItem }) {
  const { addClothes, updateClothing } = useApp();
  const [files, setFiles] = useState([]);
  const [name, setName] = useState(editItem?.name || '');
  const [category, setCategory] = useState(editItem?.category || 'Tops');
  const [colour, setColour] = useState(editItem?.colour || 'Terracotta');
  const [type, setType] = useState(editItem?.type || 'Everyday');
  const [description, setDescription] = useState(editItem?.description || '');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const accepted = ['image/jpeg', 'image/png', 'image/webp'];
  function chooseFiles(incoming) {
    const valid = Array.from(incoming).filter((file) => accepted.includes(file.type));
    if (!valid.length) return setError('Please choose JPG, PNG or WEBP images.');
    setError(''); setFiles((current) => [...current, ...valid]);
  }
  async function submit(event) {
    event.preventDefault(); setError('');
    if (!editItem && !files.length) return setError('Add at least one clothing photo to continue.');
    try {
      const base = { name: name.trim() || category, category, colour, colourHex: colourHex[colour] || '#c76b48', type, description: description.trim() };
      if (editItem) updateClothing(editItem.id, base);
      else {
        const added = await Promise.all(files.map(async (file) => ({ ...base, id: crypto.randomUUID(), name: files.length > 1 && !name.trim() ? file.name.replace(/\.[^.]+$/, '') : base.name, image: await compressImage(file), dateAdded: new Date().toISOString(), favourite: false })));
        addClothes(added);
      }
      onClose();
    } catch (issue) { setError(issue.message || 'Could not prepare that image. Try another one.'); }
  }
  return <Modal title={editItem ? 'Edit your piece' : 'Add to your closet'} eyebrow="A NEW PIECE, A NEW POSSIBILITY" onClose={onClose} wide>
    <form className="clothing-form" onSubmit={submit}>
      {!editItem && <div className={`drop-zone${dragging ? ' drag-active' : ''}`} onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFiles(event.dataTransfer.files); }}><input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple hidden onChange={(event) => chooseFiles(event.target.files)} /><span className="upload-icon"><Upload size={19} /></span><strong>Drop your photos here, or <u>browse</u></strong><small>JPG, PNG or WEBP · Multiple photos welcome</small>{files.length > 0 && <div className="upload-previews">{files.map((file, index) => <span key={`${file.name}-${index}`}>{file.name}<button type="button" onClick={(event) => { event.stopPropagation(); setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index)); }} aria-label={`Remove ${file.name}`}><X size={12} /></button></span>)}</div>}</div>}
      {editItem && <div className="edit-image-preview"><img src={editItem.image} alt={editItem.name} /><span>Image stays as uploaded</span></div>}
      <div className="form-grid"><label>Piece name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Rust cotton kurta" /></label><label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((option) => <option key={option}>{option}</option>)}</select></label><label>Colour<select value={colour} onChange={(event) => setColour(event.target.value)}>{colourNames.map((option) => <option key={option}>{option}</option>)}</select></label><label>Clothing type<select value={type} onChange={(event) => setType(event.target.value)}>{['Everyday', 'Workwear', 'Occasion', 'Traditional', 'Sportswear', 'Layering'].map((option) => <option key={option}>{option}</option>)}</select></label><label className="form-span">A note, if you like<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows="2" placeholder="Fabric, fit, a memory attached..." /></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-wine">{editItem ? 'Save changes' : `Add ${files.length || ''} ${files.length === 1 ? 'piece' : 'to wardrobe'}`}</button></div>
    </form>
  </Modal>;
}

export default function Wardrobe() {
  const { data, toggleClothingFavourite, removeClothing } = useApp();
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All pieces');
  const [colourFilter, setColourFilter] = useState('All colours');
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const filtered = useMemo(() => data.clothes.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()) && (categoryFilter === 'All pieces' || item.category === categoryFilter) && (colourFilter === 'All colours' || item.colour.toLowerCase() === colourFilter.toLowerCase()) && (!favouritesOnly || item.favourite)), [data.clothes, search, categoryFilter, colourFilter, favouritesOnly]);
  function deleteItem(id) { if (window.confirm('Remove this piece from your wardrobe?')) removeClothing(id); }
  return <div className="wardrobe-page">
    <div className="page-title-row"><div><span className="eyebrow">THE PIECES THAT MAKE YOU, YOU</span><h1>My wardrobe<span className="title-dot">.</span></h1><p>{data.clothes.length ? `${data.clothes.length} pieces and counting. Every one has a story.` : 'A little home for everything you love to wear.'}</p></div><button className="button button-wine" onClick={() => setModal(true)}><Plus size={17} /> Add clothes</button></div>
    <div className="wardrobe-toolbar"><div className="wardrobe-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find that one piece..." /><kbd>/</kbd></div><div className="filter-group"><label className="select-wrap"><Filter size={15} /><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All pieces</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label><label className="select-wrap"><select value={colourFilter} onChange={(event) => setColourFilter(event.target.value)}><option>All colours</option>{colourNames.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label><button className={`favourite-filter${favouritesOnly ? ' selected' : ''}`} onClick={() => setFavouritesOnly((value) => !value)}>♡ <span>Favourites</span></button></div></div>
    {filtered.length ? <div className="clothing-grid">{filtered.map((item) => <ClothingCard key={item.id} item={item} onFavourite={toggleClothingFavourite} onEdit={(piece) => { setEditItem(piece); setModal(true); }} onDelete={deleteItem} />)}</div> : data.clothes.length ? <div className="empty-state"><div className="empty-symbol">⌕</div><h2>Nothing in this little corner.</h2><p>Try a different search or clear a filter.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategoryFilter('All pieces'); setColourFilter('All colours'); setFavouritesOnly(false); }}>Clear filters</button></div> : <div className="wardrobe-empty"><div className="empty-closet-art"><span>✿</span><Shirt size={62} strokeWidth={1} /></div><div><span className="eyebrow">A CLOSET IS A COLLECTION OF FEELINGS</span><h2>Let’s start with the pieces you reach for.</h2><p>Upload photos of your own clothes. FitCheck never fills your wardrobe with pretend pieces.</p><button className="button button-wine" onClick={() => setModal(true)}><Upload size={16} /> Upload your first pieces</button></div></div>}
    {modal && <ClothingForm editItem={editItem} onClose={() => { setModal(false); setEditItem(null); }} />}
  </div>;
}