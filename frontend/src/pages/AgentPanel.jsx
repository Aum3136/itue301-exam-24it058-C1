import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function AgentPanel() {
  const { token, role } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubError, setHubError] = useState('');
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;

    async function fetchHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok) {
          setHubs(data.hubs || []);
        }
      } catch {
        setHubError('Unable to load hubs.');
      }
    }

    fetchHubs();
  }, [role]);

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

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');

    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setStatusMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch (err) {
      setStatusError(err.message);
    }
  }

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
          <h2>Update Parcel Status</h2>
          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label className="form-label" htmlFor="parcelId">
                Parcel ID
              </label>
              <input
                id="parcelId"
                type="text"
                className="form-input"
                placeholder="Enter Parcel MongoDB _id"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="nextStatus">
                Next Status
              </label>
              <select
                id="nextStatus"
                className="form-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              Update Status
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
