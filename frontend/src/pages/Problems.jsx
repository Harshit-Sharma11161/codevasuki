import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function Problems() {
  const [problems, setProblems] = useState([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [tag, setTag] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true); setError('');
    api.get('/problems', { params: { search: search || undefined, difficulty: difficulty || undefined, tag: tag || undefined } })
      .then(r => setProblems(r.data.data.problems || []))
      .catch(() => setError('Could not load problems. Check that the backend is running.'))
      .finally(() => setLoading(false));
  }, [search, difficulty, tag]);
  const tags = [...new Set(problems.flatMap(p => p.tags || []))].sort();
  return <section>
    <div className="eyebrow">PRACTICE ARENA</div><h1>Problems</h1>
    <p className="muted">Pick a challenge and sharpen your problem-solving skills.</p>
    <div className="panel" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
      <input aria-label="Search problems" placeholder="Search by title, description or topic" value={search} onChange={e => setSearch(e.target.value)} />
      <select aria-label="Filter by difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
        <option value="">All difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option>
      </select>
      <select aria-label="Filter by topic" value={tag} onChange={e => setTag(e.target.value)}>
        <option value="">All topics</option>{tags.map(t => <option key={t}>{t}</option>)}
      </select>
    </div>
    {loading ? <p>Loading problems…</p> : error ? <div className="error">{error}</div> : problems.length === 0 ? <div className="panel empty-state">No problems match these filters.</div> :
      <div className="problem-list">{problems.map(p => <article className="panel problem-row" key={p._id}>
        <div><h3>{p.title}</h3><p className="muted">{p.tags?.join(' · ')}</p></div>
        <span className={`difficulty ${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
        <Link className="btn secondary" to={`/problems/${p._id}`}>Solve</Link>
      </article>)}</div>}
  </section>;
}
