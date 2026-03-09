import { NavLink } from "react-router-dom";

const links = [
  { to: "/register", label: "Registration" },
  { to: "/card", label: "QR Card" },
  { to: "/scanner", label: "Scanner" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/reports", label: "Reports" },
];

function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h1 className="text-sm font-bold uppercase tracking-[0.18em] text-slate-700">
          Smart QR Access Control
        </h1>
        <nav className="flex flex-wrap gap-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
