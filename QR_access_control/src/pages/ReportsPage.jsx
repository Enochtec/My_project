import { useMemo, useState } from "react";
import { fetchAttendanceReport } from "../lib/api";

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function ReportsPage() {
  const today = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);

  const [startDate, setStartDate] = useState(formatDate(sevenDaysAgo));
  const [endDate, setEndDate] = useState(formatDate(today));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const summary = useMemo(() => {
    const uniqueUsers = new Set(rows.map((row) => row.user_id)).size;
    const totalScans = rows.reduce((sum, row) => sum + Number(row.total_scans), 0);
    return { uniqueUsers, totalScans };
  }, [rows]);

  async function loadReport() {
    setLoading(true);
    setError("");
    try {
      const payload = await fetchAttendanceReport(startDate, endDate);
      setRows(payload.rows);
    } catch (apiError) {
      setRows([]);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-xl font-semibold text-slate-900">Attendance Reports</h2>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Start Date
          </label>
          <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            End Date
          </label>
          <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
        <button className="btn-primary" onClick={loadReport} disabled={loading}>
          {loading ? "Generating..." : "Generate Report"}
        </button>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Unique Users</p>
          <p className="text-2xl font-bold text-slate-900">{summary.uniqueUsers}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Total Scans</p>
          <p className="text-2xl font-bold text-slate-900">{summary.totalScans}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2">User</th>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">First Entry</th>
              <th className="px-3 py-2">Last Exit</th>
              <th className="px-3 py-2">Scans</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.user_id}-${row.attendance_date}-${index}`} className="border-t border-slate-100">
                <td className="px-3 py-2">
                  {row.first_name} {row.last_name}
                </td>
                <td className="px-3 py-2">{row.attendance_date}</td>
                <td className="px-3 py-2">{row.first_entry ? new Date(row.first_entry).toLocaleString() : "-"}</td>
                <td className="px-3 py-2">{row.last_exit ? new Date(row.last_exit).toLocaleString() : "-"}</td>
                <td className="px-3 py-2">{row.total_scans}</td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="px-3 py-4 text-slate-500" colSpan={5}>
                  Run report to see attendance rows.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportsPage;
