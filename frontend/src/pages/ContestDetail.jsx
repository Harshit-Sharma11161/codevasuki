import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ContestDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [contest, setContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    api.get(`/contests/${id}`).then(r => setContest(r.data.data.contest)).catch(e => setError(e.response?.data?.message || 'Unable to load contest.'));
    api.get(`/contests/${id}/leaderboard`).then(r => setLeaderboard(r.data.data.leaderboard || [])).catch(() => {});
  }, [id]);
  const participate = async () => {
    setError(''); setMessage('');
    try { await api.post(`/contests/${id}/participate`); setMessage('You are registered for this contest.'); }
    catch (e) { setError(e.response?.data?.message || 'Could not register for contest.'); }
  };
  if (error && !contest) return <div className="error">{error}</div>;
  if (!contest) return <p>Loading contest…</p>;
  return <section>
    <Link to="/contests" className="muted">← All contests</Link>
    <div className="eyebrow">CONTEST DETAILS</div><h1>{contest.title}</h1><p className="muted">{contest.description}</p>
    <p><strong>Status:</strong> {contest.status}</p>
    <p><strong>Starts:</strong> {new Date(contest.startsAt).toLocaleString()}</p>
    <p><strong>Ends:</strong> {new Date(contest.endsAt).toLocaleString()}</p>
    {user && contest.status !== 'ended' && <button className="btn primary" onClick={participate}>Register for contest</button>}
    {message && <p className="success">{message}</p>}{error && <p className="error">{error}</p>}
    <h2>Problems</h2>
    {contest.problems?.length ? <div className="problem-list">{contest.problems.map(p => <article className="panel problem-row" key={p._id}>
      <div><h3>{p.title}</h3><span className="muted">{p.tags?.join(' · ')}</span></div>
      <span className={`difficulty ${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
      <Link className="btn secondary" to={`/problems/${p._id}`}>Open problem</Link>
    </article>)}</div> : <p className="muted">No problems added to this contest yet.</p>}
    <h2>Contest leaderboard</h2>
    {leaderboard.length ? <div className="panel table-wrap"><table><thead><tr><th>Rank</th><th>Coder</th><th>University</th><th>Solved</th><th>Rating</th></tr></thead>
      <tbody>{leaderboard.map(row => <tr key={row.user._id}><td>#{row.rank}</td><td>{row.user.username}</td><td>{row.user.university || '—'}</td><td>{row.solved}</td><td>{row.user.rating}</td></tr>)}</tbody></table></div> : <p className="muted">No contest rankings yet.</p>}
  </section>;
}
