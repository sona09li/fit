import { useState } from 'react';
import { ArrowRight, Check, RefreshCw, Sparkles, WandSparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/Modal.jsx';
import { generateOutfit, styleNote } from '../utils/outfitGenerator.js';

const occasions = ['College', 'Office', 'Casual', 'Party', 'Wedding', 'Festival', 'Traditional Function', 'Travel', 'Date Night'];

export default function OutfitGenerator() {
  const { data, saveOutfit } = useApp();
  const [occasion, setOccasion] = useState('College');
  const [look, setLook] = useState(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  function generate() { setLook(generateOutfit(data.clothes, occasion)); }
  function save() {
    if (!look?.length) return;
    saveOutfit({ name: name.trim() || `${occasion} mood`, description: styleNote(look, occasion), items: look.map((item) => item.id), occasion, colours: [...new Set(look.map((item) => item.colour))], favourite: false, collectionIds: [] });
    setSaving(false); setName('');
  }
  return <div className="generator-page">
    <section className="generator-intro"><span className="generator-spark">✦</span><span className="eyebrow">YOUR CLOSET, WITH A LITTLE CREATIVE SPARK</span><h1>What’s the <em>occasion?</em></h1><p>We’ll remix what you already own. No made-up closet, promise.</p></section>
    <section className="occasion-picker"><div className="occasion-heading"><span>01</span><div><h2>Set the scene</h2><p>Where’s the day taking you?</p></div></div><div className="occasion-options">{occasions.map((item, index) => <button key={item} className={occasion === item ? 'occasion-chip chosen' : 'occasion-chip'} onClick={() => setOccasion(item)}><span>{['☀', '◈', '◌', '✷', '❋', '✿', '❀', '↗', '♡'][index]}</span>{item}</button>)}</div><button className="button button-wine generate-button" disabled={!data.clothes.length} onClick={generate}><WandSparkles size={17} /> {look ? 'Generate another look' : 'Find me a look'} <ArrowRight size={16} /></button>{!data.clothes.length && <small className="generator-note">Add clothes to your wardrobe to get started.</small>}</section>
    {look?.length > 0 && <section className="generated-look"><div className="look-title"><div><span className="eyebrow">A LOOK FOR YOUR {occasion.toUpperCase()}</span><h2>Meet your new <em>favourite.</em></h2></div><button className="icon-button refresh-button" onClick={generate} title="Generate another look" aria-label="Generate another look"><RefreshCw size={17} /></button></div><div className="look-result"><div className="look-pieces">{look.map((item, index) => <div className="look-piece" key={`${item.id}-${index}`}><img src={item.image} alt={item.name} /><span>{item.category}</span><strong>{item.name}</strong><small>{item.colour}</small></div>)}</div><aside className="styling-note"><span className="note-flower">✿</span><span className="eyebrow">THE STYLING NOTE</span><p>{styleNote(look, occasion)}</p><div className="look-palette">{[...new Set(look.map((item) => item.colour))].map((colour) => <span key={colour}><i style={{ background: look.find((item) => item.colour === colour)?.colourHex }} />{colour}</span>)}</div><button className="button button-dark" onClick={() => setSaving(true)}><Check size={16} /> Save this look</button></aside></div></section>}
    {look && look.length === 0 && <div className="empty-state"><div className="empty-symbol">✿</div><h2>We need a few more pieces to make the mix.</h2><p>Add some different categories to your wardrobe and try again.</p></div>}
    {!look && <div className="generator-footnote"><Sparkles size={16} /><span>Every suggestion is built only from your uploaded wardrobe pieces.</span></div>}
    {saving && <Modal title="Keep this look close" eyebrow="SAVE TO YOUR STYLE JOURNAL" onClose={() => setSaving(false)}><div className="save-look-form"><label>Give it a name<input value={name} onChange={(event) => setName(event.target.value)} placeholder={`${occasion} mood`} autoFocus /></label><div className="modal-actions"><button className="button button-quiet" onClick={() => setSaving(false)}>Cancel</button><button className="button button-wine" onClick={save}><Check size={16} /> Save look</button></div></div></Modal>}
  </div>;
}