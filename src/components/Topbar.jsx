import { Bell, Search, Menu, X, CircleUserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Topbar({ onMenu, onSearch }) {
  const { data } = useApp();
  const { signOut } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  async function handleSignOut() {
    await signOut();
    navigate('/login', { replace: true });
  }
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
      <div className="topbar-breadcrumb"><span>YOUR STYLE, YOUR STORY</span><strong>Namaste, {data.profile.name.trim().split(' ')[0] || 'there'} <span>✦</span></strong></div>
      <div className="topbar-actions">
        <button className="search-trigger" onClick={onSearch}><Search size={17} /><span>Search your closet</span><kbd>/</kbd></button>
        <div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} />{data.clothes.length + data.outfits.length > 0 && <i />}</button>{notificationsOpen && <div className="notification-popover"><div><strong>Your style notes</strong><button className="icon-button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={15} /></button></div><p>{data.clothes.length || data.outfits.length ? `Your closet has ${data.clothes.length} pieces and ${data.outfits.length} saved looks. Keep building your style story.` : 'Your style notes will show up here as you build your closet.'}</p></div>}</div>
        <button className="topbar-login" onClick={handleSignOut}>Log out</button>
        <Link to="/profile" className="avatar-link" aria-label="Open profile">{data.profile.photo ? <img src={data.profile.photo} alt="" /> : data.profile.name ? <span>{data.profile.name.slice(0, 1)}</span> : <CircleUserRound size={19} strokeWidth={1.6} />}</Link>
      </div>
    </header>
  );
}