import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, ShieldCheck, X } from 'lucide-react'
import './Navbar.css'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Scam Detector', to: '/detector' },
  { label: 'AI Recovery Assistant', to: '/assistant' },
  { label: 'Report Scam', to: '/report' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link className="navbar-brand" to="/" onClick={closeMenu} aria-label="ScamShield home">
          <span className="brand-mark" aria-hidden="true">
            <ShieldCheck size={23} strokeWidth={2.2} />
          </span>
          <span className="brand-name">Scam<span>Shield</span></span>
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div id="primary-navigation" className={`navbar-content${menuOpen ? ' is-open' : ''}`}>
          <ul className="navbar-links">
            {navigation.map(({ label, to }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`}
                  onClick={closeMenu}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link className="login-button" to="/login" onClick={closeMenu}>Login</Link>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
