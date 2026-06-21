import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '@/data/navigation';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <NavLink
          to="/"
          aria-label="EcoTrack home"
          className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-colors hover:text-emerald-400"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-base shadow-lg shadow-emerald-500/20 transition-transform group-hover:scale-110"
          >
            🌱
          </span>
          <span className="hidden sm:inline">EcoTrack</span>
        </NavLink>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              aria-label={item.label}
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/10'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span aria-hidden="true" className="text-base">
                {item.icon}
              </span>
              <span className="hidden md:inline">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
