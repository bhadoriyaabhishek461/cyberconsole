import { Link, useLocation } from "react-router-dom";
import { Shield, Search, BarChart3, Target, FileDown } from "lucide-react";

const items = [
  { to: "/", label: "Analyzer", icon: Search },
  { to: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { to: "/simulator", label: "Simulator", icon: Target },
  { to: "/report", label: "Report", icon: FileDown },
];

export function Header() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-40 bg-void/85 backdrop-blur-md border-b border-machined">
      <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="size-11 bg-volt flex items-center justify-center rounded-xl shadow-volt group-hover:rotate-3 transition-transform">
            <Shield className="size-6 text-void" strokeWidth={3} />
          </div>
          <div className="leading-tight">
            <h1 className="font-black text-xl tracking-tight uppercase">
              Cyber<span className="text-volt">Shield</span>
            </h1>
            <p className="text-dim text-[10px] font-bold uppercase tracking-[0.2em]">AI Defense Console</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 bg-plate border-2 border-machined rounded-xl p-1">
          {items.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors ${
                  active ? "bg-volt text-void" : "text-dim hover:text-white"
                }`}
              >
                <Icon className="size-3.5" strokeWidth={3} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden sm:flex items-center gap-3 text-right">
          <div>
            <div className="text-dim text-[10px] font-bold uppercase tracking-widest">Operator</div>
            <div className="text-sm font-black uppercase">Agent 001</div>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden flex items-center gap-1 px-4 pb-3 overflow-x-auto">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`shrink-0 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${
                active ? "bg-volt text-void" : "bg-plate text-dim border border-machined"
              }`}
            >
              <Icon className="size-3.5" strokeWidth={3} />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
