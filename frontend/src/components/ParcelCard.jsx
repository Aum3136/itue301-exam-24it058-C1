const STATUS_COLORS = {
  booked: { bg: '#DBEAFE', text: '#1E40AF' },
  'in-transit': { bg: '#FFEDD5', text: '#9A3412' },
  'out-for-delivery': { bg: '#F3E8FF', text: '#6B21A8' },
  delivered: { bg: '#DCFCE7', text: '#166534' },
  cancelled: { bg: '#F3F4F6', text: '#4B5563' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <span
          className="status-pill"
          style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
        >
          {status}
        </span>
      </div>

      <div className="parcel-meta">
        <div>
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div>
          <span className="meta-label">Weight</span>
          <span className="meta-value">{weightKg} kg</span>
        </div>
        <div>
          <span className="meta-label">Service</span>
          <span className="meta-value">
            {serviceType === 'express' ? (
              <span className="express-tag">EXPRESS</span>
            ) : (
              serviceType
            )}
          </span>
        </div>
        <div>
          <span className="meta-label">Charge</span>
          <span className="meta-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && onCancel && (
        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}
