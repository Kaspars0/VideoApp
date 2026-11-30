import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { clean } from '../utils';

export default function AuthModal({ onClose }) {
  const { doLogin, doRegister } = useAuth();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ username: '', password: '', firstname: '', lastname: '' });

  const set = (k) => (e) => setForm({ ...form, [k]: clean(e.target.value) });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') await doLogin(form.username, form.password);
      else await doRegister(form);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{mode === 'login' ? 'Log in' : 'Register'}</h2>
        {error && <div className="error">{error}</div>}
        {mode === 'register' && (
          <>
            <input placeholder="First name" value={form.firstname} onChange={set('firstname')} required />
            <input placeholder="Last name" value={form.lastname} onChange={set('lastname')} required />
          </>
        )}
        <input placeholder="Username" value={form.username} onChange={set('username')} required />
        <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required />
        <button type="submit" className="btn">{mode === 'login' ? 'Log in' : 'Register'}</button>
        <p className="muted switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'No account? Register' : 'Have an account? Log in'}
        </p>
      </form>
    </div>
  );
}