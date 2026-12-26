import { NavLink } from 'react-router-dom';
import { BookHeart, CalendarDays, CircleUserRound, Compass, LayoutDashboard, Palette, Shirt, Sparkles, WandSparkles } from 'lucide-react';

const links = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/wardrobe', label: 'My wardrobe', icon: Shirt },
  { to: '/studio', label: 'Outfit studio', icon: Sparkles },
  { to: '/try-on', label: 'Virtual try-on', icon: WandSparkles },
  { to: '/generator', label: 'Daily looks', icon: CalendarDays },
  { to: '/colours', label: 'Colour studio', icon: Palette },
  { to: '/collections', label: 'Collections', icon: BookHeart },
  { to: '/profile', label: 'Profile & settings', icon: CircleUserRound },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand-lockup">
        <span className="brand-mark">f<span>.</span></span>
        <span><strong>fitcheck</strong><small>YOUR DIGITAL CLOSET</small></span>
      </NavLink>
      <div className="side-label">YOUR SPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="side-flower" aria-hidden="true">✿</div>
        <p>Apne kapde,<br />apna style,<br />apni pehchaan!</p>
        <span>Made for your kind of beautiful.</span>
      </div>
    </aside>
  );
}