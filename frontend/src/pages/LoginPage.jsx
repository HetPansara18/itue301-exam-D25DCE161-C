import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { customer, token, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [registerMode, setRegisterMode] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token && customer) return <Navigate to={customer.role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const signedInCustomer = registerMode
        ? await register(form)
        : await login(form.email, form.password);
      navigate(location.state?.from?.pathname || (signedInCustomer.role === 'agent' ? '/agent' : '/my-parcels'), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="hero-panel">
        <span className="hero-kicker">SwiftParcel / Your delivery, in motion</span>
        <h1>Every parcel has a story. Follow it all the way home.</h1>
        <p>Book a pickup, track each update, and know exactly where your delivery is.</p>
        <div className="hero-route"><span>CHD</span><i /><span>YOUR CITY</span></div>
      </section>
      <section className="auth-panel">
        <div className="form-heading">
          <span className="eyebrow">{registerMode ? 'Get started' : 'Welcome back'}</span>
          <h2>{registerMode ? 'Create your account' : 'Sign in to SwiftParcel'}</h2>
          <p>{registerMode ? 'Book and track parcels from one place.' : 'Your deliveries are just a sign-in away.'}</p>
        </div>
        <form onSubmit={submit} className="form-stack">
          {registerMode && <>
            <label>Full name<input name="name" value={form.name} onChange={change} autoComplete="name" required /></label>
            <label>Phone <span className="optional">(optional)</span><input name="phone" value={form.phone} onChange={change} autoComplete="tel" /></label>
          </>}
          <label>Email<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={change} autoComplete={registerMode ? 'new-password' : 'current-password'} required minLength={registerMode ? 6 : undefined} /></label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button button-primary button-wide" disabled={loading}>{loading ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="switch-mode">
          {registerMode ? 'Already have an account?' : 'New to SwiftParcel?'}
          {' '}<button className="text-button" onClick={() => { setError(''); setRegisterMode(!registerMode); }}> {registerMode ? 'Sign in' : 'Create an account'}</button>
        </p>
      </section>
    </main>
  );
}
