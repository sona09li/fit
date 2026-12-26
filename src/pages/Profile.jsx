import { useRef, useState } from 'react';
import { Camera, Check, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { compressImage } from '../utils/storage.js';

const styleOptions = ['Indo-western', 'Minimal', 'Streetwear', 'Classic', 'Bohemian', 'Traditional', 'Soft tailoring'];
const colourOptions = ['Terracotta', 'Sage', 'Wine', 'Cream', 'Blush', 'Indigo', 'Marigold', 'Black'];
const swatches = { Terracotta: '#c76b48', Sage: '#a8b69a', Wine: '#702d43', Cream: '#fff7eb', Blush: '#f3d5d4', Indigo: '#345179', Marigold: '#e9ad36', Black: '#242322' };

export default function Profile() {
  const { data, updateProfile } = useApp();
  const { user, profile, saveAccountProfile } = useAuth();
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const [name, setName] = useState(profile?.full_name || data.profile.name);
  const email = user?.email || data.profile.email;
  const [styles, setStyles] = useState(data.profile.styles || []);
  const [colours, setColours] = useState(data.profile.colours || []);
  function toggle(list, value, setter) { setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]); }
  async function save() {
    setSaving(true); setSaveError(''); setSaved(false);
    try {
      await saveAccountProfile({ full_name: name.trim(), preferred_fashion: profile?.preferred_fashion || 'All styles', favorite_colours: colours, fashion_interests: styles, avatar_style: data.profile.avatar, onboarding_complete: true });
      updateProfile({ name: name.trim(), email, styles, colours });
      setSaved(true); window.setTimeout(() => setSaved(false), 2200);
    } catch (issue) { setSaveError(issue.message || 'Could not save your profile.'); }
    finally { setSaving(false); }
  }
  async function upload(file) { if (!file) return; try { const photo = await compressImage(file, 800); updateProfile({ photo }); } catch { setSaved(false); } }
  return <div className="profile-page"><div className="page-title-row"><div><span className="eyebrow">THE PERSON BEHIND THE PALETTE</span><h1>Profile & settings<span className="title-dot">.</span></h1><p>A few details to make your FitCheck feel more like you.</p></div><button className="button button-wine" onClick={save} disabled={saving}><Check size={16} /> {saving ? 'Saving…' : saved ? 'Saved!' : 'Save changes'}</button></div>{saveError && <p className="form-error" role="alert">{saveError}</p>}
    <div className="profile-layout"><aside className="profile-card"><div className="profile-card-art"><span>✿</span><small>FITCHECK / YOU</small></div><div className="profile-avatar-wrap"><div className="profile-avatar">{data.profile.photo ? <img src={data.profile.photo} alt="Profile" /> : name ? <span>{name.slice(0, 1)}</span> : <UserRound size={31} strokeWidth={1.2} />}</div><button onClick={() => fileRef.current?.click()} aria-label="Change profile photo"><Camera size={15} /><input type="file" ref={fileRef} hidden accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event.target.files?.[0])} /></button></div><h2>{name || 'Your name'}</h2><p>{email || 'Add your email'}</p><div className="profile-stat-row"><div><strong>{data.clothes.length}</strong><span>pieces</span></div><i /><div><strong>{data.outfits.length}</strong><span>looks</span></div></div><div className="profile-note"><UserRound size={15} /><span>Your closet and photos stay on this device.</span></div></aside>
      <section className="profile-settings"><div className="settings-section"><div className="settings-section-title"><span className="settings-number">01</span><div><h2>The basics</h2><p>Your account identity is managed securely by sign-in.</p></div></div><div className="profile-fields"><label>Your name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></label><label>Account email<input type="email" value={email} readOnly aria-readonly="true" /></label></div></div><div className="settings-section"><div className="settings-section-title"><span className="settings-number">02</span><div><h2>Your style language</h2><p>Pick the words that feel like your wardrobe.</p></div></div><div className="preference-chips">{styleOptions.map((style) => <button key={style} className={styles.includes(style) ? 'preference-chip selected' : 'preference-chip'} onClick={() => toggle(styles, style, setStyles)}>{styles.includes(style) && <Check size={13} />}{style}</button>)}</div></div><div className="settings-section"><div className="settings-section-title"><span className="settings-number">03</span><div><h2>Colours you love</h2><p>We’ll keep your favourite shades in mind.</p></div></div><div className="preference-colours">{colourOptions.map((colour) => <button key={colour} className={colours.includes(colour) ? 'preference-colour selected' : 'preference-colour'} onClick={() => toggle(colours, colour, setColours)}><i style={{ backgroundColor: swatches[colour] }} />{colour}{colours.includes(colour) && <Check size={13} />}</button>)}</div></div><div className="settings-section avatar-setting"><div className="settings-section-title"><span className="settings-number">04</span><div><h2>Your preview avatar</h2><p>This is used in the outfit builder and try-on studio.</p></div></div><div className="avatar-setting-options">{['classic', 'soft', 'tall'].map((avatar) => <button key={avatar} onClick={() => updateProfile({ avatar })} className={data.profile.avatar === avatar ? 'avatar-option selected' : 'avatar-option'}><span className={`mini-avatar mini-${avatar}`}><i /></span><span>{avatar === 'classic' ? 'Classic' : avatar === 'soft' ? 'Soft curve' : 'Tall'}</span>{data.profile.avatar === avatar && <Check size={14} />}</button>)}</div></div></section></div>
  </div>;
}