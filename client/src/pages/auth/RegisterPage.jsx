import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { TextField } from '../../components/ui/Field.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorNotice } from '../../components/ui/Feedback.jsx';
import { fieldErrorsFromApi, validateRegister } from '../../lib/validation.js';
import { AuthShell } from './AuthShell.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validateRegister(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    setSubmitError(null);
    try {
      const { confirm: _confirm, phone, ...rest } = form;
      await register({ ...rest, ...(phone.trim() && { phone }) });
    } catch (error) {
      setErrors(fieldErrorsFromApi(error.details));
      setSubmitError(error);
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create an account to nominate" intro="Your account holds up to two nominations and shows the jury’s decision on each.">
      <form className="form" onSubmit={onSubmit} noValidate>
        <ErrorNotice error={submitError} />
        <TextField label="Full name" autoComplete="name" value={form.name} onChange={update('name')} error={errors.name} />
        <div className="form__row">
          <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={update('email')} error={errors.email} />
          <TextField
            label="Mobile number"
            type="tel"
            autoComplete="tel"
            optional
            value={form.phone}
            onChange={update('phone')}
            error={errors.phone}
          />
        </div>
        <div className="form__row">
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="8 or more characters with a letter and a number"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
          />
          <TextField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={update('confirm')}
            error={errors.confirm}
          />
        </div>
        <Button type="submit" loading={busy} className="btn--block">
          Create account
        </Button>
        <p className="form__switch">
          Already registered?{' '}
          <Link to="/login" state={location.state}>
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
