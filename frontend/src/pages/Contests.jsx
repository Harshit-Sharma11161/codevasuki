import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
function formatDate(value) { return new Date(value).toLocaleString(); }
export default function Contests() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/contests').then(r => setContests(r.data.data.contests || [])).catch(e => setError(e.response?.data?.message || 'Could not load contests.')).finally(() => setLoading(false)); }, []);
  return <section><div className="eyebrow">COMPETE & IMPROVE</div><h1>Contests</h1><p className="muted">Take part in scheduled coding contests and track the problems included.</p>
    {loading ? <p>Loading contests…</p> : error ? <div className="error">{error}</div> : contests.length === 0 ? <div className="panel empty-state"><h3>No contests published yet</h3><p className="muted">New contests will appear here when the contest team publishes them.</p></div> :
    <div className="contest-grid">{contests.map(c => <article className="panel contest-card" key={c._id}><div className="contest-top"><span className={`contest-status ${c.status}`}>{c.status}</span><span className="muted small">{c.problems?.length || 0} problems</span></div><h3>{c.title}</h3><p className="muted">{c.description}</p><p className="small">Starts: {formatDate(c.startsAt)}</p><p className="small">Ends: {formatDate(c.endsAt)}</p><Link className="btn secondary" to={`/contests/${c._id}`}>View contest</Link></article>)}</div>}
  </section>;
}
