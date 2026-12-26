import { Link } from 'react-router-dom';

export default function PublicLayout({ children }) {
  return <div className="public-shell"><header className="public-header"><Link to="/collections" className="brand-lockup"><span className="brand-mark">f<span>.</span></span><span><strong>fitcheck</strong><small>YOUR DIGITAL CLOSET</small></span></Link><nav><Link to="/login">Log in</Link><Link className="button button-wine" to="/signup">Create account</Link></nav></header><main className="public-main">{children}</main></div>;
}