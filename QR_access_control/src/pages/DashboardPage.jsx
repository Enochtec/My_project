import { useState } from "react";
import { fetchDashboard, updatePreferences } from "../lib/api";

function DashboardPage() {
  const [userId, setUserId] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadDashboard() {
    if (!userId) return;

    setLoading(true);
    setError("");
    try {
      const payload = await fetchDashboard(userId);
      setDashboard(payload);
    } catch (apiError) {
      setDashboard(null);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }

  async function changePreference(notificationFrequency) {
    try {
      await updatePreferences(userId, notificationFrequency);
      await loadDashboard();
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-semibold text-slate-900">User Dashboard</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <input
            className="input max-w-sm"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            placeholder="Enter user ID"
          />
          <button className="btn-primary" onClick={loadDashboard} disabled={loading}>
            {loading ? "Loading..." : "Load Dashboard"}
          </button>
        </div>
        {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      </div>

      {dashboard ? (
        <>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">
              {dashboard.user.first_name} {dashboard.user.last_name}
            </h3>
            <p className="text-sm text-slate-500">{dashboard.user.email}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-600">Notification:</span>
              {["daily", "weekly", "monthly"].map((option) => (
                <button
                  key={option}
                  className={`rounded-full px-3 py-1 ${
                    dashboard.user.notification_frequency === option
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                  onClick={() => changePreference(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h4 className="text-base font-semibold text-slate-900">Recent Entry/Exit Logs</h4>
            {dashboard.logs.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No logs yet.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Event</th>
                      <th className="px-3 py-2">Gate</th>
                      <th className="px-3 py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.logs.map((log) => (
                      <tr key={log.id} className="border-t border-slate-100">
                        <td className="px-3 py-2 uppercase">{log.event_type}</td>
                        <td className="px-3 py-2">{log.gate_name}</td>
                        <td className="px-3 py-2">{new Date(log.scanned_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}

export default DashboardPage;
