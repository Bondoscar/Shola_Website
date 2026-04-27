import { Outlet, NavLink, Link } from "react-router-dom";
import { useState } from "react";
import { Menu, X, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header
        className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/70"
        data-testid="public-header"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group" data-testid="brand-logo-link">
            <div className="h-8 w-8 bg-slate-900 text-white flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display font-semibold text-slate-900 tracking-tight text-lg">
              NexaCore<span className="text-blue-600">.</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? "text-slate-900" : "text-slate-500 hover:text-slate-900"
                  }`
                }
                data-testid={`nav-${l.label.toLowerCase()}`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/contact">
              <Button
                className="rounded-sm bg-blue-600 hover:bg-blue-700 text-white text-sm h-9 px-5"
                data-testid="header-cta-button"
              >
                Get a Consultation
              </Button>
            </Link>
          </div>

          <button
            className="md:hidden text-slate-700"
            onClick={() => setOpen(!open)}
            data-testid="mobile-menu-toggle"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-slate-200 bg-white" data-testid="mobile-menu">
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `text-sm font-medium ${isActive ? "text-slate-900" : "text-slate-600"}`
                  }
                  data-testid={`mobile-nav-${l.label.toLowerCase()}`}
                >
                  {l.label}
                </NavLink>
              ))}
              <Link to="/contact" onClick={() => setOpen(false)}>
                <Button className="w-full rounded-sm bg-blue-600 hover:bg-blue-700 text-white">
                  Get a Consultation
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-300" data-testid="public-footer">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2 mb-6">
                <div className="h-8 w-8 bg-white text-slate-900 flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <span className="font-display font-semibold text-white text-lg tracking-tight">
                  NexaCore<span className="text-blue-400">.</span>
                </span>
              </div>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                Engineering trust in technology. We build, secure, and scale enterprise
                software for organizations that can&apos;t afford to compromise.
              </p>
              <div className="mt-6 text-xs text-slate-500 font-mono">
                contact@nexacore.systems
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-blue-400 font-bold mb-4">
                Company
              </div>
              <ul className="space-y-3 text-sm">
                <li><Link to="/about" className="hover:text-white">About</Link></li>
                <li><Link to="/careers" className="hover:text-white">Careers</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-blue-400 font-bold mb-4">
                Services
              </div>
              <ul className="space-y-3 text-sm">
                <li><Link to="/services" className="hover:text-white">Software & Mobile</Link></li>
                <li><Link to="/services" className="hover:text-white">Cloud & Security</Link></li>
                <li><Link to="/services" className="hover:text-white">IT Infrastructure</Link></li>
                <li><Link to="/services" className="hover:text-white">Outsourcing</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs uppercase tracking-[0.2em] text-blue-400 font-bold mb-4">
                Admin
              </div>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link to="/admin/login" className="hover:text-white" data-testid="footer-admin-login">
                    Admin Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} NexaCore Systems. All rights reserved.</span>
            <span className="font-mono">Built for resilience.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
