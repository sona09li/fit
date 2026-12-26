import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const fashionOptions = ['Indo-Bihari', 'Western', 'Indo-Western', 'All styles'];
const colourOptions = [
  { name: 'Terracotta', hex: '#C76B48' }, { name: 'Marigold', hex: '#E9AD36' }, { name: 'Wine', hex: '#702D43' },
  { name: 'Sage', hex: '#A8B69A' }, { name: 'Blush', hex: '#F3D5D4' }, { name: 'Cream', hex: '#FFF7EB' },
  { name: 'Black', hex: '#242322' }, { name: 'Indigo', hex: '#345179' },
];
const interestOptions = ['Casual', 'Traditional', 'College', 'Party', 'Wedding', 'Streetwear'];

export default function Onboarding() {
  const { user, profile, profileError, saveAccountProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');
  const [preferredFashion, setPreferredFashion] = useState(profile?.preferred_fashion || '');
  const [colours, setColours] = useState(profile?.favorite_colours || []);
  const [interests, setInterests] = useState(profile?.fashion_interests || []);
  const [avatar, setAvatar] = useState(profile?.avatar_style || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  function toggle(value, list, setter) { setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]); }

  async function submit(event) {
    event.preventDefault(); setError('');
    if (!preferredFashion || !colours.length || !interests.length || !avatar) return setError('Choose a style, at least one colour and interest, and an avatar to continue.');
    setBusy(true);
    try {
      await saveAccountProfile({ full_name: fullName.trim(), preferred_fashion: preferredFashion, favorite_colours: colours, fashion_interests: interests, avatar_style: avatar, onboarding_complete: true });
      navigate('/', { replace: true });
    } catch (issue) { setError(issue.message || 'We could not save your preferences. Check your Supabase profile table setup.'); }
    finally { setBusy(false); }
  }

  return <AuthLayout eyebrow="YOUR FIRST FITCHECK" title={<>Make it feel like <em>you.</em></>} description="A few little preferences help us make your private closet feel at home." collection={undefined}>
    {profileError && <p className="form-error" role="alert">Your profile table needs to be set up in Supabase before preferences can be saved.</p>}
    <form className="onboarding-form" onSubmit={submit}>
      <label className="onboarding-name">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" maxLength="80" placeholder="Your name" required /></label>
      <fieldset className="onboarding-group"><legend>01 · Preferred fashion</legend><div className="preference-chips">{fashionOptions.map((option) => <button type="button" key={option} className={preferredFashion === option ? 'preference-chip selected' : 'preference-chip'} onClick={() => setPreferredFashion(option)}>{preferredFashion === option && <Check size={13} />}{option}</button>)}</div></fieldset>
      <fieldset className="onboarding-group"><legend>02 · Favourite colours</legend><div className="onboarding-swatches">{colourOptions.map((colour) => <button type="button" key={colour.name} className={colours.includes(colour.name) ? 'onboarding-swatch selected' : 'onboarding-swatch'} onClick={() => toggle(colour.name, colours, setColours)} aria-label={colour.name} title={colour.name}><i style={{ backgroundColor: colour.hex }} />{colours.includes(colour.name) && <Check size={13} />}</button>)}</div></fieldset>
      <fieldset className="onboarding-group"><legend>03 · Fashion interests</legend><div className="preference-chips">{interestOptions.map((option) => <button type="button" key={option} className={interests.includes(option) ? 'preference-chip selected' : 'preference-chip'} onClick={() => toggle(option, interests, setInterests)}>{interests.includes(option) && <Check size={13} />}{option}</button>)}</div></fieldset>
      <fieldset className="onboarding-group"><legend>04 · Preferred avatar</legend><div className="avatar-options">{['classic', 'soft', 'tall'].map((option) => <button type="button" key={option} onClick={() => setAvatar(option)} className={avatar === option ? 'avatar-option selected' : 'avatar-option'}><span className={`mini-avatar mini-${option}`}><i /></span><span>{option === 'classic' ? 'Classic' : option === 'soft' ? 'Soft curve' : 'Tall'}</span>{avatar === option && <Check size={14} />}</button>)}</div></fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-wine login-submit" disabled={busy}>{busy ? 'Saving your style…' : 'Save preferences'} <Sparkles size={15} /></button>
    </form>
  </AuthLayout>;
}