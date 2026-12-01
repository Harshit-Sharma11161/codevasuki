import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'coder';
  const winRate = user?.totalBattles ? Math.round((user.wins / user.totalBattles) * 100) : 0;
  return <section className="dashboard-page">
    <div className="dashboard-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h1>Welcome back, {firstName}.</h1><p className="muted">Every problem solved makes you a stronger competitor.</p></div><Link className="btn primary" to="/problems">Find a challenge <span aria-hidden="true">↗</span></Link></div>
    <div className="profile-strip panel"><div className="avatar">{firstName.charAt(0).toUpperCase()}</div><div className="profile-summary"><strong>{user?.name || 'CodeVasuki member'}</strong><span>@{user?.username || 'coder'} · {user?.university || 'University not set'}</span></div><Link to="/profile" className="text-link">Edit profile →</Link></div>
    <div className="stats dashboard-stats">
      <div className="panel stat"><small>Current rating</small><strong>{user?.rating ?? 1000}</strong><span className="stat-note">Elo rating</span></div>
      <div className="panel stat"><small>Problems solved</small><strong>{user?.problemsSolved ?? 0}</strong><span className="stat-note">Accepted challenges</span></div>
      <div className="panel stat"><small>Battle wins</small><strong>{user?.wins ?? 0}</strong><span className="stat-note">{user?.totalBattles ?? 0} total battles</span></div>
      <div className="panel stat"><small>Win rate</small><strong>{winRate}%</strong><span className="stat-note">Across completed battles</span></div>
    </div>
    <div className="dashboard-grid">
      <article className="panel dashboard-card"><div className="card-icon">⌘</div><div className="eyebrow">01 / PRACTICE</div><h2>Sharpen your skills</h2><p className="muted">Explore curated Easy and Medium problems, write code and get instant feedback from the judge.</p><Link className="text-link" to="/problems">Browse problem library →</Link></article>
      <article className="panel dashboard-card"><div className="card-icon">↗</div><div className="eyebrow">02 / COMPETE</div><h2>Track your position</h2><p className="muted">See how your rating compares with other CodeVasuki developers around the community.</p><Link className="text-link" to="/leaderboard">View leaderboard →</Link></article>
    </div>
  </section>;
}
