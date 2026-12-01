import React , { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
export default function Profile() {
  const { user, refreshUser, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', username: '', email: '', university: '', department: '' });
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  useEffect(() => { refreshUser().then(u => setForm({ name:u.name||'', username:u.username||'', email:u.email||'', university:u.university||'', department:u.department||'' })).catch(() => setError('Unable to load your profile.')).finally(() => setLoading(false)); }, []);
  const change = e => setForm(current => ({ ...current, [e.target.name]: e.target.value }));
  const submit = async e => { e.preventDefault(); setSaving(true); setMessage(''); setError(''); try { const { data } = await api.patch('/users/profile', { name:form.name, university:form.university, department:form.department }); updateUser(data.data.user); setMessage('Your profile has been updated.'); } catch (err) { setError(err.response?.data?.message || 'Could not update profile.'); } finally { setSaving(false); } };
  if (loading) return <p className="muted">Loading your profile…</p>;
  return <section className="profile-page"><div className="eyebrow">ACCOUNT SETTINGS</div><div className="profile-title"><div><h1>Your profile</h1><p className="muted">Manage the details shown to the CodeVasuki community.</p></div><Link to="/dashboard" className="btn secondary">Back to dashboard</Link></div>
    <div className="profile-layout"><aside className="panel profile-card"><div className="avatar avatar-large">{(form.name || 'C').charAt(0).toUpperCase()}</div><h2>{form.name || 'Your name'}</h2><p className="muted">@{form.username}</p><div className="profile-rating"><small>Current rating</small><strong>{user?.rating ?? 1000}</strong></div><div className="profile-meta"><span>{form.university || 'University not set'}</span><span>{form.department || 'Department not set'}</span></div></aside>
      <form className="panel profile-form" onSubmit={submit}><h2>Personal information</h2><p className="muted">Your username and email are used to identify your account.</p>
        <label>Full name<input name="name" value={form.name} onChange={change} required maxLength="80" /></label>
        <div className="form-two"><label>Username<input value={form.username} disabled /></label><label>Email address<input value={form.email} disabled /></label></div>
        <div className="form-two"><label>University<input name="university" value={form.university} onChange={change} maxLength="120" placeholder="Your university" /></label><label>Department<input name="department" value={form.department} onChange={change} maxLength="80" placeholder="e.g. CSE" /></label></div>
        {message && <div className="success">{message}</div>}{error && <div className="error">{error}</div>}
        <div className="form-actions"><button className="btn primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>
      </form></div>
  </section>;
}
