import { Link } from "react-router-dom";

function HomePage() {
  return (
    <section className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-3xl font-bold text-slate-900">Smart QR-Based Access Control</h2>
      <p className="mt-3 max-w-2xl text-slate-600">
        Register users, issue smart QR cards, scan at gate points, record entry/exit logs, and generate attendance reports from one dashboard.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="btn-primary" to="/register">
          Start Registration
        </Link>
        <Link className="btn-secondary" to="/scanner">
          Open Scanner
        </Link>
      </div>
    </section>
  );
}

export default HomePage;
