import React, { useEffect, useState, useMemo } from 'react';
import { io } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
export default function Battles() {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [state, setState] = useState('Connect to the battle queue when you are ready.');
  const [match, setMatch] = useState(null);
  const [remaining, setRemaining] = useState(null);
  const [error, setError] = useState('');
  const [language, setLanguage] = useState('cpp');
  const [code, setCode] = useState('// Write your battle solution here');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState('');
  const token = localStorage.getItem('cv_token');

  useEffect(() => {
    if (!user || !token) return;
    const s = io(socketUrl, { auth: { token }, transports: ['websocket', 'polling'] });
    s.on('connect', () => setState('Connected. Join the queue to find an opponent.'));
    s.on('connect_error', e => setError(e.message || 'Could not connect to battle server.'));
    s.on('match:found', data => { setMatch(data); setState('Opponent found! Join the battle room.'); });
    s.on('battle:started', data => { setMatch(prev => ({ ...(prev || {}), ...data })); setState('Battle in progress'); });
    s.on('battle:tick', data => setRemaining(data.remainingSeconds));
    s.on('battle:finished', data => {
      setState(data.winnerId === (user.id || user._id) ? 'You won!' : data.winnerId ? 'Battle finished. Your opponent won.' : 'Battle ended in a draw.');
    });
    s.on('battle:cancelled', data => setState(`Battle cancelled: ${data.reason || 'cancelled'}`));
    s.on('battle:error', data => setError(data.message || 'Battle error'));
    setSocket(s);
    return () => s.disconnect();
  }, [user, token]);

  const clock = useMemo(() => remaining == null ? '—' : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`, [remaining]);
  const joinQueue = () => { setError(''); setMatch(null); setSubmissionResult(''); setState('Searching for an opponent…'); socket?.emit('queue:join', {}, ack => { if (ack && !ack.success) setError(ack.message); }); };
  const leaveQueue = () => { socket?.emit('queue:leave', {}); setState('You left the queue.'); };
  const joinBattle = () => { if (match?.battleId) socket?.emit('battle:join', { battleId: match.battleId }, ack => { if (ack?.success) setState('Battle in progress'); else setError(ack?.message || 'Could not join battle'); }); };
  const submit = async () => {
    if (!match?.battleId) return;
    setSubmitting(true); setError(''); setSubmissionResult('Evaluating battle submission…');
    try {
      const { data } = await api.post(`/battles/${match.battleId}/submissions`, { language, sourceCode: code });
      const result = data.data.submission;
      setSubmissionResult(`${result.verdict} · ${result.passedTests}/${result.totalTests} tests passed`);
    } catch (e) { setError(e.response?.data?.message || 'Battle submission failed.'); setSubmissionResult(''); }
    finally { setSubmitting(false); }
  };

  if (!user) return <section className="panel"><h1>1v1 Battles</h1><p>Please log in to enter matchmaking.</p></section>;
  return <section className="battle-page">
    <div className="eyebrow">LIVE COMPETITION</div><h1>1v1 Coding Battles</h1>
    <p className="muted">Find a similarly rated opponent and solve the same problem before the server-controlled timer ends.</p>
    <div className="panel battle-card">
      <div className="battle-status"><span className="status-dot" />{state}</div>
      <div className="battle-clock">{clock}</div>
      {match && <div className="match-summary">
        <h3>Match found</h3><p>Opponent: {match.opponent?.username || 'Matched coder'}</p><p>Battle ID: {match.battleId}</p>
        <button className="btn primary" onClick={joinBattle}>Join battle room</button>
        {match.problem && <div className="battle-problem"><h2>{match.problem.title}</h2><p>{match.problem.description}</p><span className={`difficulty ${String(match.problem.difficulty).toLowerCase()}`}>{match.problem.difficulty}</span></div>}
        <div className="editor-toolbar">
          <select value={language} onChange={e => setLanguage(e.target.value)}><option value="cpp">C++</option><option value="java">Java</option><option value="python">Python</option></select>
          <button className="btn primary" onClick={submit} disabled={submitting || state !== 'Battle in progress'}>{submitting ? 'Submitting…' : 'Submit battle solution'}</button>
        </div>
        <Editor height="380px" theme="vs-dark" language={language === 'cpp' ? 'cpp' : language} value={code} onChange={v => setCode(v || '')} options={{ fontSize: 14, minimap: { enabled: false }, automaticLayout: true }} />
        {submissionResult && <div className="result-box">{submissionResult}</div>}
      </div>}
      <div className="battle-actions"><button className="btn primary" onClick={joinQueue} disabled={!socket || Boolean(match?.battleId)}>Find opponent</button><button className="btn secondary" onClick={leaveQueue} disabled={!socket}>Leave queue</button></div>
      {error && <p className="error">{error}</p>}
      <p className="muted small">Battle timing, verdicts, winner determination and rating updates are controlled by the backend.</p>
    </div>
  </section>;
}
