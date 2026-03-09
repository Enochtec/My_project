const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
}

export async function registerUser(input) {
  return request("/users/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function fetchUsers() {
  return request("/users");
}

export async function fetchUserCard(userId) {
  return request(`/users/${userId}/card`);
}

export async function regenerateQr(userId) {
  return request(`/users/${userId}/qr/regenerate`, {
    method: "POST",
  });
}

export async function verifyScan(qrRawText, gateName) {
  return request("/scans/verify", {
    method: "POST",
    body: JSON.stringify({ qrRawText, gateName }),
  });
}

export async function fetchDashboard(userId, limit = 50) {
  return request(`/users/${userId}/dashboard?limit=${limit}`);
}

export async function updatePreferences(userId, notificationFrequency) {
  return request(`/users/${userId}/preferences`, {
    method: "PATCH",
    body: JSON.stringify({ notificationFrequency }),
  });
}

export async function fetchAttendanceReport(startDate, endDate) {
  const params = new URLSearchParams({ startDate, endDate });
  return request(`/reports/attendance?${params.toString()}`);
}
