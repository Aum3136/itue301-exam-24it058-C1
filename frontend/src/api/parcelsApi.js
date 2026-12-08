const API_URL = import.meta.env.VITE_API_URL;

export async function getAllParcels(token) {
  const res = await fetch(`${API_URL}/parcels`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load parcels');
  }
  return data.parcels || [];
}

export async function getHubs() {
  const res = await fetch(`${API_URL}/hubs`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load hubs');
  }
  return data.hubs || [];
}
