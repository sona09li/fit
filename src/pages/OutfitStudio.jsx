import { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, Save, Sparkles, X } from 'lucide-react';
import AvatarPreview from '../components/AvatarPreview.jsx';
import Modal from '../components/Modal.jsx';
import { useApp } from '../context/AppContext.jsx';

const slots = [
  { key: 'top', label: 'Top / one-piece', accepts: ['Tops', 'Shirts', 'T-shirts', 'Kurtis', 'Dresses', 'Sarees', 'Lehengas'] },
  { key: 'bottom', label: 'Bottom', accepts: ['Jeans', 'Trousers', 'Skirts'] },
  { key: 'dupatta', label: 'Dupatta / layer', accepts: ['Dupattas', 'Jackets'] },
  { key: 'footwear', label: 'Footwear', accepts: ['Footwear'] },
  { key: 'accessory', label: 'Accessories', accepts: ['Accessories'] },
  { key: 'bag', label: 'Bag', accepts: ['Bags'] },
];

export default function OutfitStudio() {
  const { data, saveOutfit, setData } = useApp();
  const [selected, setSelected] = useState({});
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const chosen = Object.values(selected).map((id) => data.clothes.find((item) => item.id === id)).filter(Boolean);
  const palette = [...new Set(chosen.map((item) => item.colour))];
  function setSlot(key, id) { setSelected((current) => ({ ...current, [key]: id })); }
  function save() {
    if (!chosen.length) return;
    const outfit = { name: name.trim() || 'A look of my own', description: description.trim(), items: chosen.map((item) => item.id), colours: palette, favourite: false, occasion: 'Personal style', collectionIds: collectionId ? [collectionId] : [] };
    saveOutfit(outfit);
    if (collectionId) setData((current) => ({ ...current, collections: current.collections.map((item) => item.id === collectionId ? { ...item, outfitIds: [...new Set([...item.outfitIds, current.outfits[0]?.id].filter(Boolean))] } : item) }));
    setSaving(false); setName(''); setDescription(''); setCollectionId('');
  }
  const editableSlots = useMemo(() => slots, []);
  return <div className="studio-page">
    <div className="page-title-row"><div><span className="eyebrow">A LITTLE MIXING, A LOT OF MAGIC</span><h1>Outfit studio<span className="title-dot">.</span></h1><p>Build a look from the pieces already in your closet.</p></div><span className="studio-mark"><Sparkles size={16} /> LOOK BUILDER / 01</span></div>
    {!data.clothes.length ? <div className="empty-state studio-no-clothes"><div className="empty-symbol">✿</div><h2>First, give your closet a few characters.</h2><p>Your outfit studio will use only clothes you have uploaded.</p><a className="button button-wine" href="/wardrobe">Go to my wardrobe <ArrowRight size={16} /></a></div> : <div className="studio-layout">
      <section className="studio-controls"><div className="studio-panel-heading"><span className="eyebrow">THE BUILDING BLOCKS</span><span>{chosen.length} selected</span></div>{editableSlots.map((slot) => {
        const options = data.clothes.filter((item) => slot.accepts.includes(item.category));
        const active = data.clothes.find((item) => item.id === selected[slot.key]);
        return <div className={`slot-row${active ? ' slot-active' : ''}`} key={slot.key}><div className="slot-number">{String(editableSlots.indexOf(slot) + 1).padStart(2, '0')}</div><div className="slot-content"><label htmlFor={`slot-${slot.key}`}>{slot.label}</label><div className="slot-select-wrap">{active && <img src={active.image} alt="" />}<select id={`slot-${slot.key}`} value={selected[slot.key] || ''} onChange={(event) => setSlot(slot.key, event.target.value)}><option value="">{options.length ? 'Choose a piece...' : 'No matching pieces yet'}</option>{options.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.colour}</option>)}</select>{selected[slot.key] && <button aria-label={`Remove ${slot.label}`} onClick={() => setSlot(slot.key, '')}><X size={15} /></button>}</div></div></div>;
      })}<button className="button button-wine studio-save-button" disabled={!chosen.length} onClick={() => setSaving(true)}><Save size={16} /> Save this look</button></section>
      <section className="studio-preview-column"><div className="studio-preview-toolbar"><span>YOUR CANVAS</span><span><i className="live-dot" /> LIVE PREVIEW</span></div><AvatarPreview items={chosen} avatar={data.profile.avatar} className="builder-preview" /><div className="preview-summary"><div><span className="eyebrow">THE COLOUR STORY</span><strong>{palette.length ? palette.join(' · ') : 'Your palette appears here'}</strong></div><div className="summary-swatches">{chosen.map((item) => <i key={item.id} title={item.colour} style={{ backgroundColor: item.colourHex }} />)}</div></div></section>
    </div>}
    {saving && <Modal title="Give your look a name" eyebrow="SAVE THIS LITTLE MOMENT" onClose={() => setSaving(false)}><div className="save-look-form"><label>Look name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Sunday in the city" autoFocus /></label><label>Style notes<textarea rows="3" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What makes this combination feel like you?" /></label><label>Add to a collection<select value={collectionId} onChange={(event) => setCollectionId(event.target.value)}><option value="">No collection yet</option>{data.collections.map((collection) => <option value={collection.id} key={collection.id}>{collection.name}</option>)}</select></label><div className="modal-actions"><button className="button button-quiet" onClick={() => setSaving(false)}>Cancel</button><button className="button button-wine" onClick={save}><Check size={16} /> Save outfit</button></div></div></Modal>}
  </div>;
}