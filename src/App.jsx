import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Home from './pages/Home.jsx';
import Wardrobe from './pages/Wardrobe.jsx';
import OutfitStudio from './pages/OutfitStudio.jsx';
import VirtualTryOn from './pages/VirtualTryOnStudio.jsx';
import OutfitGenerator from './pages/OutfitGenerator.jsx';
import ColourStudio from './pages/ColourStudio.jsx';
import Collections from './pages/Collections.jsx';
import Profile from './pages/Profile.jsx';
import FashionCollection from './pages/FashionCollection.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import UpdatePassword from './pages/UpdatePassword.jsx';
import Onboarding from './pages/Onboarding.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import { useApp } from './context/AppContext.jsx';
import { useAuth } from './context/AuthContext.jsx';

function AuthLoading() {
  return <main className="auth-loading"><span className="loading-mark">f<span>.</span></span><p>Opening your FitCheck…</p></main>;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { storageError, data, dataReady } = useApp();
  const { configured, user, profile, profileError, loading } = useAuth();
  const matched = data.clothes.filter((item) => `${item.name} ${item.category} ${item.colour}`.toLowerCase().includes(query.toLowerCase())).slice(0, 5);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleShortcut(event) {
      const tag = document.activeElement?.tagName;
      if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        event.preventDefault();
        setSearchOpen(true);
        setQuery('');
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  if (location.pathname === '/login') return user ? <Navigate to={profile?.onboarding_complete ? '/' : '/onboarding'} replace /> : <Login />;
  if (location.pathname === '/signup') return user ? <Navigate to={profile?.onboarding_complete ? '/' : '/onboarding'} replace /> : <Signup />;
  if (location.pathname === '/forgot-password') return <ForgotPassword />;
  if (location.pathname === '/update-password') return <UpdatePassword />;
  if (location.pathname === '/onboarding') {
    if (!configured) return <Navigate to="/login" replace />;
    if (loading) return <AuthLoading />;
    if (!user) return <Navigate to="/login" replace />;
    if (profile?.onboarding_complete) return <Navigate to="/" replace />;
    return <Onboarding />;
  }

  const editorialRoute = location.pathname === '/collections' || location.pathname.startsWith('/collections/');
  if (editorialRoute && !user) return <PublicLayout><Routes><Route path="/collections" element={<Collections />} /><Route path="/collections/:slug" element={<FashionCollection />} /><Route path="*" element={<Navigate to="/collections" replace />} /></Routes></PublicLayout>;
  if (!configured) return <Navigate to="/login" replace />;
  if (loading) return <AuthLoading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (profileError || !profile?.onboarding_complete) return <Navigate to="/onboarding" replace />;
  if (!dataReady) return <AuthLoading />;

  return <div className="app-shell">
    <div className={`sidebar-overlay${menuOpen ? ' visible' : ''}`} onClick={() => setMenuOpen(false)} />
    <div className={menuOpen ? 'sidebar-wrap sidebar-open' : 'sidebar-wrap'}><Sidebar /></div>
    <main className="main-shell">
      <Topbar onMenu={() => setMenuOpen(true)} onSearch={() => { setSearchOpen(true); setQuery(''); }} />
      {storageError && <div className="storage-warning" role="status">{storageError}</div>}
      <div key={location.pathname} className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/wardrobe" element={<Wardrobe />} />
          <Route path="/studio" element={<OutfitStudio />} />
          <Route path="/try-on" element={<VirtualTryOn />} />
          <Route path="/generator" element={<OutfitGenerator />} />
          <Route path="/colours" element={<ColourStudio />} />
          <Route path="/collections/:slug" element={<FashionCollection />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </main>
    {searchOpen && <div className="search-overlay" onMouseDown={(event) => event.target === event.currentTarget && setSearchOpen(false)}><div className="search-dialog"><div className="search-field"><Search size={19} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pieces in your closet..." onKeyDown={(event) => event.key === 'Escape' && setSearchOpen(false)} /><button className="icon-button" onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={19} /></button></div><div className="search-results">{query && matched.length === 0 && <p className="quiet">No pieces match that search yet.</p>}{matched.map((item) => <button key={item.id} className="search-result" onClick={() => { setSearchOpen(false); navigate('/wardrobe'); }}><img src={item.image} alt="" /><span><b>{item.name}</b><small>{item.category} · {item.colour}</small></span><span className="search-open-label">View piece ↗</span></button>)}{!query && <p className="quiet">Try a colour, category or piece name.</p>}</div></div></div>}
  </div>;
}