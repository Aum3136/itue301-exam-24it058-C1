import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllParcels, getHubs } from '../api/parcelsApi';

const API_URL = import.meta.env.VITE_API_URL;

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const STATUS_COLORS = {
  booked: { bg: '#DBEAFE', text: '#1E40AF' },
  'in-transit': { bg: '#FFEDD5', text: '#9A3412' },
  'out-for-delivery': { bg: '#F3E8FF', text: '#6B21A8' },
  delivered: { bg: '#DCFCE7', text: '#166534' },
  cancelled: { bg: '#F3F4F6', text: '#4B5563' },
};

export default function AgentPanel() {
  const { token, role } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubError, setHubError] = useState('');
  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [parcelsError, setParcelsError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  const loadParcels = useCallback(async () => {
    setParcelsLoading(true);
    setParcelsError('');
    try {
      const list = await getAllParcels(token);
      setParcels(list);
    } catch (err) {
      setParcelsError(err.message || 'Unable to load parcels.');
    } finally {
      setParcelsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (role !== 'agent') return;

    async function loadInitialData() {
      try {
        const hubList = await getHubs();
        setHubs(hubList);
      } catch {
        setHubError('Unable to load hubs.');
      }
      await loadParcels();
    }

    loadInitialData();
  }, [role, loadParcels]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  async function handleToggleHub(hubId) {
    setHubError('');
    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update hub');
      }
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
    } catch (err) {
      setHubError(err.message);
    }
  }

  async function handleAdvanceStatus(parcelId, nextStage) {
    setStatusMessage('');
    setStatusError('');
    setUpdatingId(parcelId);

    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStage }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setStatusMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      await loadParcels();
    } catch (err) {
      setStatusError(err.message);
    } finally {
      setUpdatingId('');
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Dispatch</h1>
          <p className="page-subtitle">Manage hub operations and advance parcel delivery stages.</p>
        </div>
      </div>

      <div className="section-stack">
        <section className="card">
          <h2>Operational Hubs</h2>
          {hubError && <div className="alert alert-error">{hubError}</div>}

          <div className="hub-list">
            {hubs.map((hub) => (
              <div key={hub._id} className="hub-row">
                <div>
                  <strong>{hub.name}</strong> — {hub.city} ({hub.pincode})
                  <div className="meta-label">
                    Status: {hub.isOperational ? 'Operational' : 'Offline'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleToggleHub(hub._id)}
                >
                  {hub.isOperational ? 'Mark Offline' : 'Mark Operational'}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="page-header">
            <div>
              <h2>All Shipments / Parcels</h2>
              <p className="page-subtitle">Review bookings and advance active shipments.</p>
            </div>

            <div>
              <label className="form-label" htmlFor="agentStatusFilter">
                Filter by Status
              </label>
              <select
                id="agentStatusFilter"
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="booked">booked</option>
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>
          </div>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && <div className="alert alert-success">{statusMessage}</div>}
          {parcelsLoading && <div className="page-loader">Loading shipments...</div>}
          {!parcelsLoading && parcelsError && (
            <div className="alert alert-error">{parcelsError}</div>
          )}

          {!parcelsLoading && !parcelsError && filteredParcels.length === 0 && (
            <p className="page-subtitle">No parcels found for the selected filter.</p>
          )}

          {!parcelsLoading && !parcelsError && filteredParcels.length > 0 && (
            <div className="parcel-grid">
              {filteredParcels.map((parcel) => {
                const badgeStyle = STATUS_COLORS[parcel.status] || STATUS_COLORS.booked;
                const nextStage = NEXT_STATUS[parcel.status];

                return (
                  <article key={parcel._id} className="parcel-card">
                    <div className="parcel-card-top">
                      <span className="tracking-id">{parcel.trackingId}</span>
                      <span
                        className="status-pill"
                        style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
                      >
                        {parcel.status}
                      </span>
                    </div>

                    <div className="parcel-meta">
                      <div>
                        <span className="meta-label">Customer</span>
                        <span className="meta-value">
                          {parcel.customerId?.name || 'Customer'}
                        </span>
                        {parcel.customerId?.email && (
                          <span className="meta-label">{parcel.customerId.email}</span>
                        )}
                      </div>
                      <div>
                        <span className="meta-label">Origin Hub</span>
                        <span className="meta-value">
                          {parcel.originHubId
                            ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
                            : 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="meta-label">Destination</span>
                        <span className="meta-value">{parcel.destinationCity}</span>
                      </div>
                      <div>
                        <span className="meta-label">Weight / Charge</span>
                        <span className="meta-value">
                          {parcel.weightKg} kg · ₹{parcel.charge}
                        </span>
                      </div>
                      <div>
                        <span className="meta-label">Service</span>
                        <span className="meta-value">
                          {parcel.serviceType === 'express' ? (
                            <span className="express-tag">EXPRESS</span>
                          ) : (
                            parcel.serviceType
                          )}
                        </span>
                      </div>
                    </div>

                    {nextStage && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={updatingId === parcel._id}
                        onClick={() => handleAdvanceStatus(parcel._id, nextStage)}
                      >
                        {updatingId === parcel._id
                          ? 'Updating...'
                          : `Advance to ${nextStage}`}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
