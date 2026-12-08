import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/parcels/my', { token })
      .then((result) => { if (active) setParcels(result.parcels); })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, logout, navigate]);

  const visibleParcels = useMemo(
    () => filter === 'all' ? parcels : parcels.filter((parcel) => parcel.status === filter),
    [parcels, filter]
  );

  const cancelParcel = useCallback(async (trackingId) => {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    setError('');
    try {
      const result = await apiRequest(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((current) => current.map((item) => item._id === result.parcel._id ? result.parcel : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }, [parcels, token]);

  return (
    <main className="page-shell">
      <div className="page-heading heading-with-action">
        <div><span className="eyebrow">Your shipments</span><h1>My parcels</h1><p>Every update, all in one place.</p></div>
        <select className="filter-select" aria-label="Filter parcels by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="booked">Booked</option>
          <option value="in-transit">In transit</option>
          <option value="out-for-delivery">Out for delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      {loading ? <div className="loading-state"><span className="spinner" />Loading your parcels…</div>
        : visibleParcels.length
          ? <div className="parcel-grid">{visibleParcels.map((parcel) =>
            <ParcelCard key={parcel._id} {...parcel} onCancel={cancelParcel} />
          )}</div>
          : <section className="empty-state"><div className="empty-icon">↗</div><h2>{parcels.length ? 'No parcels match this filter' : 'No parcels yet'}</h2><p>{parcels.length ? 'Try another status to see more shipments.' : 'Your next delivery journey starts with a booking.'}</p></section>}
    </main>
  );
}
