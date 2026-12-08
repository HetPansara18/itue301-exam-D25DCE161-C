import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/hubs')
      .then((result) => {
        if (!active) return;
        const operational = result.hubs.filter((hub) => hub.isOperational);
        setHubs(operational);
        if (operational.length) setForm((current) => ({ ...current, originHubId: operational[0]._id }));
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoadingHubs(false); });
    return () => { active = false; };
  }, []);

  const estimate = useMemo(() => {
    const weight = Number(form.weightKg);
    if (!Number.isFinite(weight) || weight <= 0) return 0;
    const baseCharge = 50 + 20 * weight;
    return Math.round(baseCharge * (form.serviceType === 'express' ? 1.5 : 1));
  }, [form.weightKg, form.serviceType]);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const result = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({ ...form, weightKg: Number(form.weightKg) })
      });
      setTrackingId(result.parcel.trackingId);
      setForm((current) => ({ ...current, destinationCity: '', weightKg: '' }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell narrow-shell">
      <div className="page-heading"><span className="eyebrow">Booking / New shipment</span><h1>Book a parcel</h1><p>Tell us where it’s going. We’ll take it from here.</p></div>
      <section className="surface booking-surface">
        <form onSubmit={submit} className="form-stack">
          <label>Origin hub
            <select name="originHubId" value={form.originHubId} onChange={change} disabled={loadingHubs || !hubs.length} required>
              {loadingHubs && <option value="">Loading hubs…</option>}
              {!loadingHubs && !hubs.length && <option value="">No operational hubs available</option>}
              {hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}
            </select>
          </label>
          <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={change} placeholder="e.g. Jaipur" required /></label>
          <div className="form-row">
            <label>Weight (kg)<input name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={change} placeholder="0.1 – 30" required /></label>
            <label>Service type<select name="serviceType" value={form.serviceType} onChange={change}><option value="standard">Standard</option><option value="express">Express</option></select></label>
          </div>
          <div className="estimate-box"><span>Estimated charge</span><strong>₹{estimate}</strong><small>₹50 + ₹20 × weight{form.serviceType === 'express' ? ', × 1.5 for Express' : ''}</small></div>
          {error && <p className="error-message" role="alert">{error}</p>}
          {trackingId && <p className="success-message" role="status">Parcel booked! Tracking ID: <strong>{trackingId}</strong></p>}
          <button className="button button-primary button-wide" disabled={submitting || loadingHubs || !hubs.length}>{submitting ? 'Booking…' : 'Confirm booking'}</button>
        </form>
      </section>
    </main>
  );
}
