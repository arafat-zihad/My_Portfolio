'use client';

import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AdminBrand } from './AdminBrand';

export default function AdminSignIn({ onSubmit, busy, error }: {
  onSubmit: (credentials: { email: string; password: string }) => void;
  busy: boolean; error: string;
}) {
  const [showPassword, setShowPassword] = useState(false);

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({ email: String(data.get('email') ?? ''), password: String(data.get('password') ?? '') });
  }

  return (
    <div className="admin-auth">
      <div className="admin-auth-frame">
        <AdminBrand />
        <form className="admin-card admin-auth-card" method="post" onSubmit={signIn}>
          <span className="admin-icon-box"><LockKeyhole size={19} /></span>
          <div>
            <h1>Sign in</h1>
            <p className="admin-muted">Access your portfolio admin panel.</p>
          </div>
          <label className="admin-field">Email<input type="email" name="email" required autoComplete="username" /></label>
          <label className="admin-field" htmlFor="admin-password">Password</label>
          <div className="admin-password">
            <input id="admin-password" type={showPassword ? 'text' : 'password'} name="password" required autoComplete="current-password" />
            <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          {error && <p className="admin-feedback admin-feedback-error" role="alert">{error}</p>}
          <button type="submit" className="admin-button admin-primary" disabled={busy}>{busy ? 'Connecting…' : 'Sign in'}</button>
        </form>
        <a className="admin-back" href="/"><ArrowLeft size={15} /> Back to portfolio</a>
      </div>
    </div>
  );
}
