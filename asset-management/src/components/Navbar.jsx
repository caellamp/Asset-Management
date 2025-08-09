import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

function Navbar({ onLogout, currentUser }) {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const isActive = (path) => {
    return location.pathname === path
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/home" className="brand-link" onClick={closeMobileMenu}>
            <span className="brand-icon">📦</span>
            <span className="brand-text">Asset Manager</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className={`mobile-menu-btn ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-menu ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <Link 
            to="/home" 
            className={`nav-link ${isActive('/home') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Dashboard
          </Link>
          <Link 
            to="/assets" 
            className={`nav-link ${isActive('/assets') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Assets
          </Link>
          <Link 
            to="/requests" 
            className={`nav-link ${isActive('/requests') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            All Requests
          </Link>
          <Link 
            to="/pending" 
            className={`nav-link ${isActive('/pending') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Pending
          </Link>
          <Link 
            to="/approved" 
            className={`nav-link ${isActive('/approved') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Approved
          </Link>
          <Link 
            to="/rejected" 
            className={`nav-link ${isActive('/rejected') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Rejected
          </Link>
          <Link 
            to="/admin" 
            className={`nav-link admin-link ${isActive('/admin') ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Admin
          </Link>
        </div>

        <div className="navbar-user">
          <div className="user-info">
            <span className="user-name">{currentUser?.name}</span>
            <span className="user-email">{currentUser?.email}</span>
          </div>
          <button onClick={onLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar 