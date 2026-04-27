import { Outlet, NavLink, Link } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/context/SettingsContext";
import BrandLogo from "@/components/BrandLogo";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { settings } = useSettings();
  const brandName = settings?.brand_name || "Atlantech Inc.";
  const tagline = settings?.tagline || "Engineering trust in technology";

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header
        className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/60"
        data-testid="public-header"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-[72px] flex items-center justify-between">
          <Link to="/" data-testid="brand-logo-link">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-full px-2 py-1.5">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `text-sm font-medium px-4 py-1.5 rounded-full transition-all ${
                    isActive
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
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
                className="rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm h-10 px-5"
                data-testid="header-cta-button"
              >
                Start a project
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
                <Button className="w-full rounded-full bg-slate-950 hover:bg-slate-800 text-white">
                  Start a project
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-slate-950 text-slate-300 relative overflow-hidden" data-testid="public-footer">
        <div className="absolute inset-0 bg-dot-grid-dark opacity-50 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <BrandLogo variant="dark" size="lg" />
              <p className="mt-6 text-sm text-slate-400 max-w-md leading-relaxed">
                {tagline}. We build, secure, and scale enterprise technology for
                organizations that can&apos;t afford to compromise.
              </p>
              <div className="mt-6 text-xs text-slate-500 font-mono">
                {settings?.contact_email || "contact@atlantech.inc"}
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-bold mb-4">
                Company
              </div>
              <ul className="space-y-3 text-sm">
                <li><Link to="/about" className="hover:text-white">About</Link></li>
                <li><Link to="/careers" className="hover:text-white">Careers</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-bold mb-4">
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
              <div className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-bold mb-4">
                Admin
              </div>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link to="/admin/login" className="hover:text-white" data-testid="footer-admin-login">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} {brandName}. All rights reserved.</span>
            <span className="font-mono">Built for resilience.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
