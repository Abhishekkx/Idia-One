import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { TextField } from '../../components/ui/Field.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorNotice } from '../../components/ui/Feedback.jsx';
import { validateLogin } from '../../lib/validation.js';
import { AuthShell } from './AuthShell.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setSubmitError(null);
    try {
      await login({ email: form.email.trim(), password: form.password });
    } catch (error) {
      setSubmitError(error);
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" intro="Sign in to submit nominations and follow their progress.">
      <form className="form" onSubmit={onSubmit} noValidate>
        <ErrorNotice error={submitError} />
        <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={update('email')} error={errors.email} />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <Button type="submit" loading={busy} className="btn--block">
          Sign in
        </Button>
        <p className="form__switch">
          New here?{' '}
          <Link to="/register" state={location.state}>
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
