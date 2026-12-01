import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  return <>
    <header className="topbar"><Link className="brand" to="/">&lt;Code<span>Vasuki</span>/&gt;</Link>
      <nav aria-label="Main navigation"><NavLink to="/problems">Problems</NavLink><NavLink to="/leaderboard">Leaderboard</NavLink><NavLink to="/contests">Contests</NavLink>{user && <NavLink to="/battles">1v1 Battles</NavLink>}
        {user ? <><NavLink to="/dashboard">Dashboard</NavLink><NavLink to="/profile">Profile</NavLink><button className="link-button" onClick={signOut}>Logout</button></> : <><NavLink to="/login">Login</NavLink><Link className="nav-cta" to="/register">Get started</Link></>}
      </nav>
    </header>
    <main className="container"><Outlet /></main>
    <footer><span className="brand">&lt;Code<span>Vasuki</span>/&gt;</span><p>Practice. Compete. Improve.</p></footer>
  </>;
}
