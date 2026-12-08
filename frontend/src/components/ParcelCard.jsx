const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'gray'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  const color = STATUS_COLORS[status] || 'gray';
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="eyebrow">Tracking ID</span>
          <strong className="tracking-id">{trackingId}</strong>
        </div>
        <span className={`status-pill status-${color}`}>{status}</span>
      </div>
      <div className="parcel-details">
        <div><span>Destination</span><strong>{destinationCity}</strong></div>
        <div><span>Weight</span><strong>{weightKg} kg</strong></div>
        <div><span>Service</span><strong>{serviceType}{serviceType === 'express' && <em className="express-tag">EXPRESS</em>}</strong></div>
        <div><span>Charge</span><strong>₹{charge}</strong></div>
      </div>
      {status === 'booked' && <button className="button button-danger button-small" onClick={() => onCancel(trackingId)}>Cancel parcel</button>}
    </article>
  );
}
