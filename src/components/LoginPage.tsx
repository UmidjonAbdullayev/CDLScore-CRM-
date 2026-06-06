import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface Props {
  accessDenied: boolean;
  onSignOut?: () => void;
}

export function LoginPage({ accessDenied, onSignOut }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
    if (authErr) {
      setError(authErr.message);
      setLoading(false);
      return;
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="logo-mark login-title">CDL<span>Score</span> CRM</div>
        <p className="login-sub">Sign in with credentials provided by your administrator</p>

        {accessDenied && (
          <div className="login-error">
            Your account does not have CRM access. Contact your administrator to get credentials.
          </div>
        )}
        {error && <div className="login-error">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required />
          </div>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-gold login-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          {accessDenied && onSignOut && (
            <button type="button" className="btn btn-ghost login-btn" style={{ marginTop: 8 }} onClick={onSignOut}>
              Sign out
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
