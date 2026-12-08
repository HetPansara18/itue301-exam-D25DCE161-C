import { useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { token } = useAuth();
  const [message, setMessage] = useState('');
  const [hubId, setHubId] = useState('');
  const [operational, setOperational] = useState(true);
  const [saving, setSaving] = useState(false);

  async function updateHub(event) {
    event.preventDefault();
    setMessage('');
    setSaving(true);
    try {
      await apiRequest(`/hubs/${hubId}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isOperational: operational })
      });
      setMessage('Hub operating status updated.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell narrow-shell">
      <div className="page-heading"><span className="eyebrow">Operations / Agent tools</span><h1>Agent panel</h1><p>Delivery operations and parcel status updates.</p></div>
      <section className="surface agent-placeholder">
        <div className="agent-icon">✓</div>
        <h2>Status updates</h2>
        <p>Parcel status workflow is ready for delivery operations.</p>
        <form className="form-stack hub-form" onSubmit={updateHub}>
          <h3>Update hub availability</h3>
          <label>Hub ID<input value={hubId} onChange={(event) => setHubId(event.target.value)} placeholder="MongoDB hub ID" required /></label>
          <label className="checkbox-label"><input type="checkbox" checked={operational} onChange={(event) => setOperational(event.target.checked)} /> Hub is operational</label>
          {message && <p className={message.includes('updated') ? 'success-message' : 'error-message'} role="status">{message}</p>}
          <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save hub status'}</button>
        </form>
      </section>
    </main>
  );
}
